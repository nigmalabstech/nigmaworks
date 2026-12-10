import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  messageUpdateSchema,
  reorderInputSchema,
  serviceInputSchema,
  settingsInputSchema,
  teamMemberInputSchema,
} from '@nigmaworks/shared';
import { BadRequestException } from '@nestjs/common';
import { memoryStorage } from 'multer';
import { z } from 'zod';
import { AdminGuard } from '../auth/admin.guard.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { ENV, type Env } from '../config/env.js';
import { ContactService } from '../contact/contact.service.js';
import { AdminContentService } from './admin-content.service.js';
import { AdminMessagesService } from './admin-messages.service.js';
import { MAX_UPLOAD_BYTES, saveImage } from './uploads.js';

const listQuery = z.object({
  filter: z.enum(['inbox', 'archived', 'all']).default('inbox'),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

const body = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private readonly messages: AdminMessagesService,
    private readonly content: AdminContentService,
    private readonly contact: ContactService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  // ---- Inbox ----

  @Get('messages')
  listMessages(@Query(body(listQuery)) q: z.infer<typeof listQuery>) {
    return this.messages.list(q.filter, q.page);
  }

  @Get('messages/:id')
  getMessage(@Param('id') id: string) {
    return this.messages.get(id);
  }

  @Patch('messages/:id')
  updateMessage(
    @Param('id') id: string,
    @Body(body(messageUpdateSchema)) b: z.infer<typeof messageUpdateSchema>,
  ) {
    return this.messages.setStatus(id, b.status);
  }

  @Delete('messages/:id')
  @HttpCode(204)
  deleteMessage(@Param('id') id: string) {
    return this.messages.remove(id);
  }

  /** Try the team notification email again, e.g. after fixing SMTP settings. */
  @Post('messages/:id/resend')
  async resendMessage(@Param('id') id: string) {
    await this.messages.get(id);
    await this.contact.resend(id);
    return this.messages.get(id);
  }

  // ---- Team ----

  @Get('team')
  team() {
    return this.content.team();
  }

  @Post('team')
  createMember(@Body(body(teamMemberInputSchema)) b: z.output<typeof teamMemberInputSchema>) {
    return this.content.createMember(b);
  }

  @Put('team/order')
  reorderTeam(@Body(body(reorderInputSchema)) b: z.infer<typeof reorderInputSchema>) {
    return this.content.reorderTeam(b.ids);
  }

  @Patch('team/:id')
  updateMember(
    @Param('id') id: string,
    @Body(body(teamMemberInputSchema)) b: z.output<typeof teamMemberInputSchema>,
  ) {
    return this.content.updateMember(id, b);
  }

  @Delete('team/:id')
  @HttpCode(204)
  deleteMember(@Param('id') id: string) {
    return this.content.deleteMember(id);
  }

  // ---- Services ----

  @Get('services')
  services() {
    return this.content.services();
  }

  @Post('services')
  createService(@Body(body(serviceInputSchema)) b: z.output<typeof serviceInputSchema>) {
    return this.content.createService(b);
  }

  @Put('services/order')
  reorderServices(@Body(body(reorderInputSchema)) b: z.infer<typeof reorderInputSchema>) {
    return this.content.reorderServices(b.ids);
  }

  @Patch('services/:id')
  updateService(
    @Param('id') id: string,
    @Body(body(serviceInputSchema)) b: z.output<typeof serviceInputSchema>,
  ) {
    return this.content.updateService(id, b);
  }

  @Delete('services/:id')
  @HttpCode(204)
  deleteService(@Param('id') id: string) {
    return this.content.deleteService(id);
  }

  // ---- Settings ----

  @Get('settings')
  settings() {
    return this.content.settings();
  }

  @Put('settings')
  updateSettings(@Body(body(settingsInputSchema)) b: z.infer<typeof settingsInputSchema>) {
    return this.content.updateSettings(b);
  }

  // ---- Uploads ----

  @Post('uploads')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
    }),
  )
  async upload(@UploadedFile() file: Express.Multer.File | undefined) {
    if (!file) throw new BadRequestException('Choose an image to upload.');
    return { url: await saveImage(this.env.UPLOAD_DIR, file.buffer) };
  }
}
