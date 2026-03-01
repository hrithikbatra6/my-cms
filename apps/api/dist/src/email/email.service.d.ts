export declare class EmailService {
    private transporter;
    private readonly logger;
    private readonly from;
    constructor();
    verifyConnection(): Promise<boolean>;
    sendEmail(to: string | string[], subject: string, html: string): Promise<boolean>;
    sendTicketCreated(opts: {
        to: string | string[];
        ticketNumber: string;
        ticketTitle: string;
        submitterName: string;
        priority: number;
        department: string;
        type: string;
    }): Promise<boolean>;
    sendTicketAssigned(opts: {
        to: string;
        ticketNumber: string;
        ticketTitle: string;
        assigneeName: string;
    }): Promise<boolean>;
    sendTicketStatusChanged(opts: {
        to: string | string[];
        ticketNumber: string;
        ticketTitle: string;
        newStatus: string;
        updatedByName: string;
        eventDescription?: string;
    }): Promise<boolean>;
    sendTicketEventAdded(opts: {
        to: string | string[];
        ticketNumber: string;
        ticketTitle: string;
        eventDescription: string;
        addedByName: string;
    }): Promise<boolean>;
    sendNotificationEmail(opts: {
        to: string;
        notificationTitle: string;
        notificationMessage: string;
        type: string;
        link?: string;
    }): Promise<boolean>;
}
