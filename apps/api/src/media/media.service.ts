/* eslint-disable @typescript-eslint/require-await */
import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { AuditService } from '../audit/audit.service'
import * as fs from 'fs'
import * as path from 'path'

@Injectable()
export class MediaService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async saveFile(file: Express.Multer.File, userId: string) {
    // Build the public URL for this file
    const url = `/uploads/${file.filename}`

    const mediaFile = await this.prisma.mediaFile.create({
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url,
        uploadedBy: userId,
      }
    })

    await this.auditService.log({
      userId,
      action: 'FILE_UPLOADED' as any,
      entityType: 'media' as any,
      entityId: mediaFile.id,
      metadata: {
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
      }
    })

    return mediaFile
  }

  async findAll() {
    return this.prisma.mediaFile.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    })
  }

  async deleteFile(fileId: string, userId: string) {
    const file = await this.prisma.mediaFile.findUnique({
      where: { id: fileId }
    })
    if (!file) throw new NotFoundException('File not found')

    // Delete from disk
    const filePath = path.join(process.cwd(), 'uploads', file.filename)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }

    await this.prisma.mediaFile.delete({ where: { id: fileId } })

    await this.auditService.log({
      userId,
      action: 'FILE_DELETED' as any,
      entityType: 'media' as any,
      entityId: fileId,
      metadata: { originalName: file.originalName },
    })
  }
}