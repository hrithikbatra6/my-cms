import { Injectable, Logger } from '@nestjs/common'
import * as nodemailer from 'nodemailer'
import { Transporter } from 'nodemailer'

@Injectable()
export class EmailService {
  private transporter: Transporter
  private readonly logger = new Logger(EmailService.name)
  private readonly from: string

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    const name = process.env.EMAIL_FROM_NAME || 'CMS Platform'
    const addr = process.env.EMAIL_FROM || process.env.SMTP_USER || ''
    this.from = `${name} <${addr}>`
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify()
      this.logger.log('SMTP connection verified successfully')
      return true
    } catch (err) {
      this.logger.error(`SMTP connection failed: ${err.message}`)
      return false
    }
  }

  async sendEmail(
    to: string | string[],
    subject: string,
    html: string,
  ): Promise<boolean> {
    try {
      const info = await this.transporter.sendMail({
        from: this.from,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject,
        html,
      })
      this.logger.log(`Email sent to ${to} — messageId: ${info.messageId}`)
      return true
    } catch (err) {
      this.logger.error(`Failed to send email to ${to}: ${err.message}`)
      return false
    }
  }

  // ── Helpdesk Templates ──────────────────────────────────

  async sendTicketCreated(opts: {
    to: string | string[]
    ticketNumber: string
    ticketTitle: string
    submitterName: string
    priority: number
    department: string
    type: string
  }) {
    const subject = `[HD-${opts.ticketNumber}] New ticket: ${opts.ticketTitle}`
    return this.sendEmail(opts.to, subject, ticketCreatedTemplate(opts))
  }

  async sendTicketAssigned(opts: {
    to: string
    ticketNumber: string
    ticketTitle: string
    assigneeName: string
  }) {
    const subject = `[HD-${opts.ticketNumber}] Ticket assigned to you`
    return this.sendEmail(opts.to, subject, ticketAssignedTemplate(opts))
  }

  async sendTicketStatusChanged(opts: {
    to: string | string[]
    ticketNumber: string
    ticketTitle: string
    newStatus: string
    updatedByName: string
    eventDescription?: string
  }) {
    const subject = `[HD-${opts.ticketNumber}] Status updated: ${opts.newStatus}`
    return this.sendEmail(opts.to, subject, ticketStatusChangedTemplate(opts))
  }

  async sendTicketEventAdded(opts: {
    to: string | string[]
    ticketNumber: string
    ticketTitle: string
    eventDescription: string
    addedByName: string
  }) {
    const subject = `[HD-${opts.ticketNumber}] New update on your ticket`
    return this.sendEmail(opts.to, subject, ticketEventAddedTemplate(opts))
  }

  async sendNotificationEmail(opts: {
    to: string
    notificationTitle: string
    notificationMessage: string
    type: string
    link?: string
  }) {
    return this.sendEmail(
      opts.to,
      opts.notificationTitle,
      notificationTemplate(opts),
    )
  }
}

// ── HTML Templates ─────────────────────────────────────────

function baseTemplate(title: string, content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#1E3A5F;padding:24px 32px;">
              <p style="margin:0;color:#ffffff;font-size:20px;font-weight:bold;">CMS Platform</p>
              <p style="margin:4px 0 0;color:#93c5fd;font-size:13px;">Internal Communications System</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;padding:16px 32px;border-top:1px solid #e2e8f0;">
              <p style="margin:0;color:#94a3b8;font-size:12px;">
                This is an automated message from CMS Platform. Please do not reply to this email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function badge(text: string, color: string): string {
  return `<span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold;background:${color};color:#fff;">${text}</span>`
}

function priorityColor(p: number): string {
  if (p >= 8) return '#ef4444'
  if (p >= 5) return '#f97316'
  if (p >= 3) return '#eab308'
  return '#22c55e'
}

function fieldBlock(label: string, value: string): string {
  return `
    <p style="margin:0 0 4px;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;">${label}</p>
    <p style="margin:0 0 16px;color:#1e293b;font-size:14px;">${value}</p>
  `
}

function ticketCard(fields: string): string {
  return `
    <table width="100%" cellpadding="0" cellspacing="0"
      style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;margin-bottom:24px;">
      <tr><td style="padding:20px 24px;">${fields}</td></tr>
    </table>
  `
}

function ticketCreatedTemplate(opts: {
  ticketNumber: string
  ticketTitle: string
  submitterName: string
  priority: number
  department: string
  type: string
}): string {
  const fields =
    fieldBlock('Ticket Number', `<strong style="font-size:18px;">HD-${opts.ticketNumber}</strong>`) +
    fieldBlock('Subject', opts.ticketTitle) +
    fieldBlock('Department', opts.department) +
    fieldBlock('Type', opts.type) +
    `<p style="margin:0 0 4px;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;">Priority</p>
     ${badge(`Priority ${opts.priority}`, priorityColor(opts.priority))}
     <br><br>` +
    fieldBlock('Submitted By', opts.submitterName)

  const content = `
    <h2 style="margin:0 0 8px;color:#1e293b;font-size:22px;">New Ticket Submitted</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:14px;">
      A new helpdesk ticket has been raised and is awaiting attention.
    </p>
    ${ticketCard(fields)}
    <p style="margin:0;color:#64748b;font-size:13px;">
      Log in to CMS Platform to view the full ticket and respond.
    </p>`

  return baseTemplate(`New Ticket HD-${opts.ticketNumber}`, content)
}

function ticketAssignedTemplate(opts: {
  ticketNumber: string
  ticketTitle: string
  assigneeName: string
}): string {
  const fields =
    fieldBlock('Ticket', `<strong style="font-size:18px;">HD-${opts.ticketNumber}</strong>`) +
    fieldBlock('Subject', opts.ticketTitle)

  const content = `
    <h2 style="margin:0 0 8px;color:#1e293b;font-size:22px;">Ticket Assigned to You</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:14px;">
      Hi ${opts.assigneeName}, a helpdesk ticket has been assigned to you.
    </p>
    ${ticketCard(fields)}
    <p style="margin:0;color:#64748b;font-size:13px;">
      Log in to CMS Platform to view the ticket and begin working on it.
    </p>`

  return baseTemplate(`Ticket Assigned HD-${opts.ticketNumber}`, content)
}

function ticketStatusChangedTemplate(opts: {
  ticketNumber: string
  ticketTitle: string
  newStatus: string
  updatedByName: string
  eventDescription?: string
}): string {
  const statusColors: Record<string, string> = {
    New:      '#3b82f6',
    Accepted: '#8b5cf6',
    Pending:  '#f59e0b',
    Rejected: '#ef4444',
    Complete: '#22c55e',
  }

  const fields =
    fieldBlock('Ticket', `<strong style="font-size:18px;">HD-${opts.ticketNumber}</strong>`) +
    fieldBlock('Subject', opts.ticketTitle) +
    `<p style="margin:0 0 8px;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;">New Status</p>
     ${badge(opts.newStatus, statusColors[opts.newStatus] || '#64748b')}
     <br><br>` +
    (opts.eventDescription
      ? fieldBlock('Update Note', `<em>${opts.eventDescription}</em>`)
      : '') +
    fieldBlock('Updated By', opts.updatedByName)

  const content = `
    <h2 style="margin:0 0 8px;color:#1e293b;font-size:22px;">Ticket Status Updated</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:14px;">
      Your helpdesk ticket has been updated.
    </p>
    ${ticketCard(fields)}
    <p style="margin:0;color:#64748b;font-size:13px;">
      Log in to CMS Platform to view the full ticket.
    </p>`

  return baseTemplate(`Ticket Updated HD-${opts.ticketNumber}`, content)
}

function ticketEventAddedTemplate(opts: {
  ticketNumber: string
  ticketTitle: string
  eventDescription: string
  addedByName: string
}): string {
  const fields =
    fieldBlock('Ticket', `<strong style="font-size:18px;">HD-${opts.ticketNumber}</strong>`) +
    fieldBlock('Subject', opts.ticketTitle) +
    fieldBlock('Update', `<em>${opts.eventDescription}</em>`) +
    fieldBlock('Added By', opts.addedByName)

  const content = `
    <h2 style="margin:0 0 8px;color:#1e293b;font-size:22px;">New Update on Your Ticket</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:14px;">
      There has been a new update on your helpdesk ticket.
    </p>
    ${ticketCard(fields)}
    <p style="margin:0;color:#64748b;font-size:13px;">
      Log in to CMS Platform to view and respond to your ticket.
    </p>`

  return baseTemplate(`Ticket Update HD-${opts.ticketNumber}`, content)
}

function notificationTemplate(opts: {
  notificationTitle: string
  notificationMessage: string
  type: string
  link?: string
}): string {
  const typeColors: Record<string, string> = {
    info:    '#3b82f6',
    warning: '#f59e0b',
    success: '#22c55e',
    error:   '#ef4444',
  }
  const color = typeColors[opts.type] || '#3b82f6'

  const content = `
    <div style="border-left:4px solid ${color};padding-left:16px;margin-bottom:24px;">
      <h2 style="margin:0 0 8px;color:#1e293b;font-size:20px;">${opts.notificationTitle}</h2>
      <p style="margin:0;color:#64748b;font-size:14px;">${opts.notificationMessage}</p>
    </div>
    ${opts.link
      ? `<p style="margin:0;color:#64748b;font-size:13px;">
           View in CMS: <a href="${opts.link}" style="color:#3b82f6;">${opts.link}</a>
         </p>`
      : ''}`

  return baseTemplate(opts.notificationTitle, content)
}