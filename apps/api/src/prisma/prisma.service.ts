import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  // HB ADDED
  // mediaFile: any;
  async onModuleInit() {
    await this.$connect();
  }
}
