import { PrismaClient } from "@prisma/client";
import { mockDeep, DeepMockProxy } from "jest-mock-extended";

const prismaMock = mockDeep<PrismaClient>();

jest.mock("../../src/infrastructure/database", () => ({
  __esModule: true,
  default: prismaMock,
}));

export default prismaMock as DeepMockProxy<PrismaClient>;
