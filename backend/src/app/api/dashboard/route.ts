import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async () => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const next7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [
      totalContacts,
      newContactsThisMonth,
      newContactsLastMonth,
      totalProperties,
      availableProperties,
      totalDeals,
      activeDeals,
      wonDealsThisMonth,
      wonDealsLastMonth,
      upcomingAppointments,
      pendingTasks,
      overdueTasks,
      dealsByStage,
      recentActivities,
      monthlyRevenue,
    ] = await Promise.all([
      prisma.contact.count(),
      prisma.contact.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.contact.count({ where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
      prisma.property.count(),
      prisma.property.count({ where: { status: "available" } }),
      prisma.deal.count(),
      prisma.deal.count({ where: { stage: { notIn: ["won", "lost"] } } }),
      prisma.deal.findMany({ where: { stage: "won", closedAt: { gte: startOfMonth } } }),
      prisma.deal.findMany({ where: { stage: "won", closedAt: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
      prisma.appointment.findMany({
        where: { startAt: { gte: now, lte: next7Days }, status: "scheduled" },
        include: {
          contact: { select: { firstName: true, lastName: true } },
          property: { select: { title: true } },
        },
        orderBy: { startAt: "asc" },
        take: 5,
      }),
      prisma.task.count({ where: { status: "pending" } }),
      prisma.task.count({ where: { status: "pending", dueDate: { lt: now } } }),
      prisma.deal.groupBy({
        by: ["stage"],
        _count: { id: true },
        _sum: { value: true },
      }),
      prisma.activity.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          contact: { select: { firstName: true, lastName: true } },
          deal: { select: { title: true } },
        },
      }),
      prisma.deal.aggregate({
        where: { stage: "won", closedAt: { gte: startOfMonth } },
        _sum: { commission: true, value: true },
      }),
    ]);

    const wonValueThisMonth = wonDealsThisMonth.reduce((s, d) => s + d.value, 0);
    const wonValueLastMonth = wonDealsLastMonth.reduce((s, d) => s + d.value, 0);
    const conversionRate = totalDeals > 0
      ? Math.round((wonDealsThisMonth.length / totalDeals) * 100)
      : 0;

    return successResponse({
      kpis: {
        totalContacts,
        newContactsThisMonth,
        contactsGrowth: newContactsLastMonth > 0
          ? Math.round(((newContactsThisMonth - newContactsLastMonth) / newContactsLastMonth) * 100)
          : 100,
        totalProperties,
        availableProperties,
        totalDeals,
        activeDeals,
        wonDealsThisMonth: wonDealsThisMonth.length,
        wonValueThisMonth,
        wonValueLastMonth,
        revenueGrowth: wonValueLastMonth > 0
          ? Math.round(((wonValueThisMonth - wonValueLastMonth) / wonValueLastMonth) * 100)
          : 100,
        commission: monthlyRevenue._sum.commission || 0,
        pendingTasks,
        overdueTasks,
        conversionRate,
      },
      pipeline: dealsByStage,
      upcomingAppointments,
      recentActivities,
    });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
