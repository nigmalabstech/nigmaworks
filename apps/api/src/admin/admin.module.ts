import { Module } from '@nestjs/common';
import { ContactModule } from '../contact/contact.module.js';
import { ContentModule } from '../content/content.module.js';
import { AdminContentService } from './admin-content.service.js';
import { AdminMessagesService } from './admin-messages.service.js';
import { AdminController } from './admin.controller.js';

@Module({
  imports: [ContactModule, ContentModule],
  controllers: [AdminController],
  providers: [AdminMessagesService, AdminContentService],
})
export class AdminModule {}
