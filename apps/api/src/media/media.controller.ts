import {
  Controller, Get, Post, Delete, Param,
  UseGuards, UseInterceptors, UploadedFile, Request
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { FileInterceptor } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import { extname } from 'path'
import { v4 as uuidv4 } from 'uuid'
import { RolesGuard } from '../auth/roles/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { MediaService } from './media.service'

@Controller('media')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Get()
  findAll() {
    return this.mediaService.findAll()
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        // Generate unique filename preserving extension
        const ext = extname(file.originalname)
        const filename = `${uuidv4()}${ext}`
        cb(null, filename)
      }
    }),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      // Allow images and PDFs only
      const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf']
      if (allowed.includes(file.mimetype)) {
        cb(null, true)
      } else {
        cb(new Error('File type not allowed'), false)
      }
    }
  }))
  uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) {
    return this.mediaService.saveFile(file, req.user.id)
  }

  @Delete(':id')
  deleteFile(@Param('id') id: string, @Request() req) {
    return this.mediaService.deleteFile(id, req.user.id)
  }
}