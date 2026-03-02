import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../email/email.service";

const IT_ROLES = ["admin", "it-staff", "it-manager"];

function isITStaff(roles: string[]) {
  return roles.some((r) => IT_ROLES.includes(r));
}

function formatTicketNumber(n: number): string {
  return String(n).padStart(4, "0");
}

const TICKET_INCLUDE = {
  type: true,
  department: true,
  submittedBy: { select: { id: true, name: true, email: true } },
  assignedTo: { select: { id: true, name: true, email: true } },
  additionalUsers: {
    include: { user: { select: { id: true, name: true, email: true } } },
  },
  events: {
    orderBy: { createdAt: "asc" as const },
    include: { user: { select: { id: true, name: true, email: true } } },
  },
};

const PAGE_SIZE = 25;

// Lean include for list queries — no events, no additionalUsers
const TICKET_LIST_INCLUDE = {
  type: true,
  department: true,
  submittedBy: { select: { id: true, name: true, email: true } },
  assignedTo: { select: { id: true, name: true, email: true } },
  _count: { select: { events: true, additionalUsers: true } },
};

// Full include for detail view only
const TICKET_DETAIL_INCLUDE = {
  type: true,
  department: true,
  submittedBy: { select: { id: true, name: true, email: true } },
  assignedTo: { select: { id: true, name: true, email: true } },
  additionalUsers: {
    include: { user: { select: { id: true, name: true, email: true } } },
  },
  events: {
    orderBy: { createdAt: "asc" as const },
    include: { user: { select: { id: true, name: true, email: true } } },
  },
};

@Injectable()
export class HelpdeskService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  // ── Ticket Types & Departments ───────────────────────────

  getTicketTypes() {
    return this.prisma.ticketType.findMany({ orderBy: { name: "asc" } });
  }

  createTicketType(name: string) {
    return this.prisma.ticketType.create({ data: { name } });
  }

  deleteTicketType(id: string) {
    return this.prisma.ticketType.delete({ where: { id } });
  }

  getTicketDepartments() {
    return this.prisma.ticketDepartment.findMany({ orderBy: { name: "asc" } });
  }

  createTicketDepartment(name: string) {
    return this.prisma.ticketDepartment.create({ data: { name } });
  }

  deleteTicketDepartment(id: string) {
    return this.prisma.ticketDepartment.delete({ where: { id } });
  }

  // ── Tickets ──────────────────────────────────────────────

  async findAll(
    userRoles: string[],
    filters: {
      status?: string;
      typeId?: string;
      departmentId?: string;
      assignedToId?: string;
      priority?: string;
      page?: number;
    } = {},
  ) {
    const page = Math.max(1, filters.page || 1);
    const skip = (page - 1) * PAGE_SIZE;

    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.typeId) where.typeId = filters.typeId;
    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.priority === "high") where.priority = { gte: 7 };
    if (filters.priority === "medium") where.priority = { gte: 4, lte: 6 };
    if (filters.priority === "low") where.priority = { lte: 3 };
    if (filters.assignedToId === "unassigned") where.assignedToId = null;
    else if (filters.assignedToId) where.assignedToId = filters.assignedToId;

    const [tickets, total] = await Promise.all([
      this.prisma.helpdeskTicket.findMany({
        where,
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
        skip,
        take: PAGE_SIZE,
        include: TICKET_LIST_INCLUDE,
      }),
      this.prisma.helpdeskTicket.count({ where }),
    ]);

    return {
      tickets: tickets.map((t) => this.sanitizeTicket(t, userRoles)),
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.ceil(total / PAGE_SIZE),
    };
  }

  async findOne(id: string, userRoles: string[]) {
    const ticket = await this.prisma.helpdeskTicket.findUnique({
      where: { id },
      include: TICKET_DETAIL_INCLUDE,
    });
    if (!ticket) throw new NotFoundException("Ticket not found");
    return this.sanitizeTicket(ticket, userRoles);
  }

  async createTicket(
    data: {
      typeId: string;
      departmentId: string;
      serviceLocation: string;
      additionalUserIds: string[];
      priority: number;
      computerName?: string;
      message: string;
      privateMessage?: string;
    },
    submittedById: string,
  ) {
    const ticket = await this.prisma.helpdeskTicket.create({
      data: {
        typeId: data.typeId,
        departmentId: data.departmentId,
        serviceLocation: data.serviceLocation,
        priority: data.priority,
        computerName: data.computerName,
        message: data.message,
        privateMessage: data.privateMessage,
        submittedById,
        additionalUsers: {
          create: data.additionalUserIds.map((userId) => ({ userId })),
        },
      },
      include: TICKET_INCLUDE,
    });

    // System event: ticket created
    await this.prisma.ticketEvent.create({
      data: {
        ticketId: ticket.id,
        description: "Ticket submitted",
        status: "New",
        minutes: 0,
        userId: submittedById,
        isSystemGenerated: true,
      },
    });

    // Email submitter confirmation
    this.emailService
      .sendTicketCreated({
        //   to:            ticket.submittedBy.email,
        to: "hrithikbatra6@gmail.com",
        ticketNumber: formatTicketNumber(ticket.ticketNumber),
        ticketTitle: ticket.message.slice(0, 80),
        submitterName: ticket.submittedBy.name,
        priority: ticket.priority,
        department: ticket.department.name,
        type: ticket.type.name,
      })
      .catch(() => {});

    // Email all IT staff
    const itStaff = await this.prisma.user.findMany({
      where: {
        roles: { some: { role: { name: { in: ["it-staff", "it-manager"] } } } },
      },
      select: { email: true },
    });

    for (const staff of itStaff) {
      this.emailService
        .sendTicketCreated({
          // to:            staff.email,
          to: "hrithikbatra6@gmail.com",
          ticketNumber: formatTicketNumber(ticket.ticketNumber),
          ticketTitle: ticket.message.slice(0, 80),
          submitterName: ticket.submittedBy.name,
          priority: ticket.priority,
          department: ticket.department.name,
          type: ticket.type.name,
        })
        .catch(() => {});
    }

    return ticket;
  }

  async updateTicket(
    id: string,
    data: Partial<{
      typeId: string;
      departmentId: string;
      serviceLocation: string;
      additionalUserIds: string[];
      priority: number;
      computerName: string;
      message: string;
      privateMessage: string;
    }>,
    userRoles: string[],
  ) {
    if (!isITStaff(userRoles)) throw new ForbiddenException("IT staff only");

    const { additionalUserIds, ...rest } = data;

    const ticket = await this.prisma.helpdeskTicket.update({
      where: { id },
      data: {
        ...rest,
        ...(additionalUserIds !== undefined && {
          additionalUsers: {
            deleteMany: {},
            create: additionalUserIds.map((userId) => ({ userId })),
          },
        }),
      },
      include: TICKET_INCLUDE,
    });

    return ticket;
  }

  async assignTicket(
    ticketId: string,
    assignedToId: string,
    actorRoles: string[],
  ) {
    if (!actorRoles.includes("admin") && !actorRoles.includes("it-manager")) {
      throw new ForbiddenException("IT Manager or Admin only");
    }

    const ticket = await this.prisma.helpdeskTicket.update({
      where: { id: ticketId },
      data: { assignedToId },
      include: TICKET_INCLUDE,
    });

    // Email the assignee
    if (ticket.assignedTo) {
      this.emailService
        .sendTicketAssigned({
          // to:           ticket.assignedTo.email,
          to: "hrithikbatra6@gmail.com",
          ticketNumber: formatTicketNumber(ticket.ticketNumber),
          ticketTitle: ticket.message.slice(0, 80),
          assigneeName: ticket.assignedTo.name,
        })
        .catch(() => {});
    }

    return ticket;
  }

  // ── Accept As ────────────────────────────────────────────

  async acceptAs(
    ticketId: string,
    acceptType: "User" | "Infrastructure" | "Project" | "External",
    userId: string,
    userRoles: string[],
  ) {
    if (!isITStaff(userRoles)) throw new ForbiddenException("IT staff only");

    const description = `Accepted as ${acceptType}`;

    // Create system-generated event
    const event = await this.prisma.ticketEvent.create({
      data: {
        ticketId,
        description,
        status: "Accepted",
        minutes: 0,
        userId,
        isSystemGenerated: true,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    // Update ticket status
    await this.prisma.helpdeskTicket.update({
      where: { id: ticketId },
      data: { status: "Accepted" },
    });

    // Notify submitter
    const ticket = await this.prisma.helpdeskTicket.findUnique({
      where: { id: ticketId },
      include: {
        submittedBy: true,
        additionalUsers: { include: { user: true } },
      },
    });

    if (ticket) {
      const recipients = [
        ticket.submittedBy.email,
        ...ticket.additionalUsers.map((au) => au.user.email),
      ];
      this.emailService
        .sendTicketStatusChanged({
          // to:               recipients,
          to: "hrithikbatra6@gmail.com",
          ticketNumber: formatTicketNumber(ticket.ticketNumber),
          ticketTitle: ticket.message.slice(0, 80),
          newStatus: "Accepted",
          updatedByName: event.user.name,
          eventDescription: description,
        })
        .catch(() => {});
    }

    return event;
  }

  // ── Events ───────────────────────────────────────────────

  async addEvent(
    ticketId: string,
    data: {
      description: string;
      status: string;
      minutes: number;
      userId: string;
    },
    actorRoles: string[],
  ) {
    if (!isITStaff(actorRoles)) throw new ForbiddenException("IT staff only");

    const event = await this.prisma.ticketEvent.create({
      data: {
        ticketId,
        description: data.description,
        status: data.status,
        minutes: data.minutes,
        userId: data.userId,
        isSystemGenerated: false,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    // Update ticket status to match latest event
    await this.prisma.helpdeskTicket.update({
      where: { id: ticketId },
      data: { status: data.status },
    });

    // Notify submitter + additional users
    const ticket = await this.prisma.helpdeskTicket.findUnique({
      where: { id: ticketId },
      include: {
        submittedBy: true,
        additionalUsers: { include: { user: true } },
      },
    });

    if (ticket) {
      const recipients = [
        ticket.submittedBy.email,
        ...ticket.additionalUsers.map((au) => au.user.email),
      ];

      if (data.status === "Complete" || data.status === "Rejected") {
        this.emailService
          .sendTicketStatusChanged({
            //   to:               recipients,
            to: "hrithikbatra6@gmail.com",
            ticketNumber: formatTicketNumber(ticket.ticketNumber),
            ticketTitle: ticket.message.slice(0, 80),
            newStatus: data.status,
            updatedByName: event.user.name,
            eventDescription: data.description,
          })
          .catch(() => {});
      } else {
        this.emailService
          .sendTicketEventAdded({
            //   to:               recipients,
            to: "hrithikbatra6@gmail.com",
            ticketNumber: formatTicketNumber(ticket.ticketNumber),
            ticketTitle: ticket.message.slice(0, 80),
            eventDescription: data.description,
            addedByName: event.user.name,
          })
          .catch(() => {});
      }
    }

    return event;
  }

  async updateEvent(
    eventId: string,
    data: {
      description?: string;
      status?: string;
      minutes?: number;
      userId?: string;
    },
    actorRoles: string[],
  ) {
    if (!isITStaff(actorRoles)) throw new ForbiddenException("IT staff only");

    const event = await this.prisma.ticketEvent.findUnique({
      where: { id: eventId },
    });
    if (!event) throw new NotFoundException("Event not found");
    if (event.isSystemGenerated) {
      throw new ForbiddenException("System generated events cannot be edited");
    }

    return this.prisma.ticketEvent.update({
      where: { id: eventId },
      data,
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async deleteEvent(eventId: string, actorRoles: string[]) {
    if (!actorRoles.includes("admin")) {
      throw new ForbiddenException("Admin only");
    }

    const event = await this.prisma.ticketEvent.findUnique({
      where: { id: eventId },
    });
    if (!event) throw new NotFoundException("Event not found");
    if (event.isSystemGenerated) {
      throw new ForbiddenException("System generated events cannot be deleted");
    }

    return this.prisma.ticketEvent.delete({ where: { id: eventId } });
  }

  // ── IT Staff List ────────────────────────────────────────

  async getITStaff() {
    return this.prisma.user.findMany({
      where: {
        roles: {
          some: { role: { name: { in: ["it-staff", "it-manager", "admin"] } } },
        },
      },
      select: { id: true, name: true, email: true },
    });
  }

  // ── Helpers ──────────────────────────────────────────────

  private sanitizeTicket(ticket: any, userRoles: string[]) {
    if (!isITStaff(userRoles)) {
      return { ...ticket, privateMessage: undefined };
    }
    return ticket;
  }

  async search(
    query: string,
    userRoles: string[],
    filters: {
      status?: string;
      page?: number;
    } = {},
  ) {
    if (!query || query.trim().length < 2)
      return {
        tickets: [],
        total: 0,
        page: 1,
        pageSize: PAGE_SIZE,
        totalPages: 0,
      };

    const term = query.trim().toLowerCase();
    const page = Math.max(1, filters.page || 1);
    const skip = (page - 1) * PAGE_SIZE;

    // Build base where clause
    const where: any = {};
    if (filters.status) where.status = filters.status;

    // Fetch candidates — use OR across searchable text fields
    // We fetch a larger window then score + sort in memory
    // This is efficient because indexes on ticketNumber + status narrow the set
    const candidates = await this.prisma.helpdeskTicket.findMany({
      where: {
        ...where,
        OR: [
          { message: { contains: term, mode: "insensitive" } },
          { serviceLocation: { contains: term, mode: "insensitive" } },
          { computerName: { contains: term, mode: "insensitive" } },
          // Ticket number search — strip HD- prefix if present
          ...(this.extractTicketNumber(query)
            ? [{ ticketNumber: this.extractTicketNumber(query)! }]
            : []),
        ],
      },
      include: TICKET_LIST_INCLUDE,
      orderBy: { createdAt: "desc" },
      take: 200, // score window — never load more than 200 candidates
    });

    // Score each result
    const scored = candidates
      .map((ticket) => ({
        ticket,
        score: this.scoreTicket(ticket, term),
        matches: this.getMatchReasons(ticket, term),
      }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);

    const total = scored.length
    // const skip = (page - 1) * PAGE_SIZE
    const paginated = scored
      .slice(skip, skip + PAGE_SIZE)
      .map(r => ({
        ...this.sanitizeTicket(r.ticket, userRoles),
        _matchReasons: r.matches,
        events: undefined,
      }))

    return {
      tickets: paginated,
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.ceil(total / PAGE_SIZE),
    }
  }

  // ── Scoring ──────────────────────────────────────────────

  private scoreTicket(ticket: any, term: string): number {
    let score = 0;
    const msg = ticket.message?.toLowerCase() || "";
    const loc = ticket.serviceLocation?.toLowerCase() || "";
    const pc = ticket.computerName?.toLowerCase() || "";
    const num = `hd-${String(ticket.ticketNumber).padStart(4, "0")}`;

    // Exact ticket number match — highest priority
    if (num === term || String(ticket.ticketNumber) === term) score += 200;

    // Message scoring
    if (msg === term)
      score += 100; // exact
    else if (msg.startsWith(term))
      score += 80; // starts with
    else if (msg.includes(term)) score += 40; // contains

    // Word boundary match in message (whole word)
    const wordRegex = new RegExp(`\\b${term}\\b`, "i");
    if (wordRegex.test(msg)) score += 20;

    // Location match
    if (loc.includes(term)) score += 30;

    // Computer name match
    if (pc.includes(term)) score += 30;
    if (pc === term) score += 20; // exact bonus

    // Priority boost — high priority tickets surface first for same relevance
    score += ticket.priority * 0.5;

    return score;
  }

  private getMatchReasons(ticket: any, term: string): string[] {
  const reasons: string[] = []
  const t = term.toLowerCase()
  if (ticket.message?.toLowerCase().includes(t))            reasons.push('message')
  if (ticket.serviceLocation?.toLowerCase().includes(t))    reasons.push('location')
  if (ticket.computerName?.toLowerCase().includes(t))       reasons.push('computer')
  if (ticket.submittedBy?.name?.toLowerCase().includes(t))  reasons.push('submitter')
  if (ticket.assignedTo?.name?.toLowerCase().includes(t))   reasons.push('assignee')
  if (ticket.type?.name?.toLowerCase().includes(t))         reasons.push('type')
  if (ticket.department?.name?.toLowerCase().includes(t))   reasons.push('department')
  if (ticket.events?.some((e: any) =>
    e.description?.toLowerCase().includes(t) ||
    e.user?.name?.toLowerCase().includes(t)
  ))                                                         reasons.push('events')

  return reasons
}

  private extractTicketNumber(query: string): number | null {
    // Match HD-0042 or HD-42 or just 42
    const match = query.match(/^(?:hd-?)?(\d+)$/i);
    if (match) return parseInt(match[1]);
    return null;
  }
}
