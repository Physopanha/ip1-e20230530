import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { CategoriesModule } from './categories/categories.module';
import { UsersModule } from './users/users.module';
import { TicketsModule } from './tickets/tickets.module';

@Module({
  imports: [PrismaModule, CategoriesModule, UsersModule, TicketsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
