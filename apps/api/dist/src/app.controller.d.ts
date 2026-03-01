import { EmailService } from './email/email.service';
export declare class AppController {
    private emailService;
    constructor(emailService: EmailService);
    health(): {
        status: string;
    };
    testEmail(): Promise<{
        success: boolean;
        error: string;
    } | {
        success: boolean;
        error?: undefined;
    }>;
}
