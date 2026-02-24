import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// Soft-delete middleware: intercept Article queries to filter out deleted records,
// and convert delete operations to soft-delete updates.
prisma.$use(async (params: Prisma.MiddlewareParams, next) => {
  if (params.model !== "Article") {
    return next(params);
  }

  if (params.action === "delete") {
    params.action = "update";
    params.args.data = { deletedAt: new Date() };
    return next(params);
  }

  if (params.action === "deleteMany") {
    params.action = "updateMany";
    if (params.args.data) {
      params.args.data.deletedAt = new Date();
    } else {
      params.args.data = { deletedAt: new Date() };
    }
    return next(params);
  }

  const readActions = ["findFirst", "findMany", "count"];
  if (readActions.includes(params.action)) {
    if (!params.args) params.args = {};
    if (!params.args.where) params.args.where = {};

    // Allow bypassing soft-delete filter with includeSoftDeleted flag
    if (params.args.where.includeSoftDeleted) {
      delete params.args.where.includeSoftDeleted;
    } else if (params.args.where.deletedAt === undefined) {
      params.args.where.deletedAt = null;
    }

    return next(params);
  }

  if (params.action === "findUnique" || params.action === "findUniqueOrThrow") {
    params.action = "findFirst";
    if (!params.args) params.args = {};
    if (!params.args.where) params.args.where = {};

    if (params.args.where.includeSoftDeleted) {
      delete params.args.where.includeSoftDeleted;
    } else if (params.args.where.deletedAt === undefined) {
      params.args.where.deletedAt = null;
    }

    return next(params);
  }

  return next(params);
});

export default prisma;
