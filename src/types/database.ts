import { HomeSection as PrismaHomeSection, Category as PrismaCategory } from '@prisma/client';

// Exportar los tipos directamente de Prisma
export type HomeSection = PrismaHomeSection & {
  category?: {
    id: number;
    name: string;
    slug: string;
  } | null;
};

export type Category = PrismaCategory;

// Re-exportar todos los enums y tipos útiles
export {
  SectionType,
  ProductSectionType,
  Role,
  OrderStatus,
  type HomeSection as PrismaHomeSection,
  type Category as PrismaCategory
} from '@prisma/client';