import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

const USER_PUBLIC_SELECT = {
  id: true,
  studentId: true,
  fullName: true,
  email: true,
  role: true,
};

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTicketDto) {
    try {
      return await this.prisma.ticket.create({
        data: dto,
        include: {
          user: { select: USER_PUBLIC_SELECT },
          category: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BadRequestException('Invalid userId or categoryId');
      }
      throw error;
    }
  }

  findAll(filters: {
    status?: TicketStatus;
    categoryId?: number;
    search?: string;
  }) {
    const where: Prisma.TicketWhereInput = {};

    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { lastSeen: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.ticket.findMany({
      where,
      include: {
        user: { select: USER_PUBLIC_SELECT },
        category: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: {
        user: { select: USER_PUBLIC_SELECT },
        category: true,
        comments: {
          include: { user: { select: USER_PUBLIC_SELECT } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!ticket) {
      throw new NotFoundException(`Ticket #${id} not found`);
    }
    return ticket;
  }

  async update(id: number, dto: UpdateTicketDto) {
    await this.findOne(id);
    try {
      return await this.prisma.ticket.update({
        where: { id },
        data: dto,
        include: {
          user: { select: USER_PUBLIC_SELECT },
          category: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BadRequestException('Invalid userId or categoryId');
      }
      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.ticket.delete({ where: { id } });
  }
}