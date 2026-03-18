import { CreditStatus, CreditType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { notifyAdmin } from "@/lib/notify";
import { sendWhatsApp, whatsappTemplates } from "@/lib/whatsapp";

export async function checkOverdueCredits() {
  const today = new Date();

  const overdueTransactions = await prisma.creditTransaction.findMany({
    where: {
      status: { in: [CreditStatus.PENDING, CreditStatus.DUE] },
      dueDate: { lt: today },
      type: CreditType.ORDER_CHARGED
    },
    include: {
      buyer: {
        include: {
          buyerProfile: true
        }
      }
    }
  });

  for (const transaction of overdueTransactions) {
    await prisma.creditTransaction.update({
      where: { id: transaction.id },
      data: { status: CreditStatus.OVERDUE }
    });

    const daysOverdue = Math.floor(
      (today.getTime() - transaction.dueDate!.getTime()) / (1000 * 60 * 60 * 24)
    );

    if ([3, 7, 15].includes(daysOverdue)) {
      await sendWhatsApp(
        transaction.buyer.phone,
        whatsappTemplates.paymentReminder(
          transaction.buyer.buyerProfile?.businessName || transaction.buyer.name,
          transaction.amount,
          daysOverdue,
          transaction.orderId || transaction.id
        )
      );
    }

    if (daysOverdue >= 30 && transaction.buyer.status !== "SUSPENDED") {
      await prisma.user.update({
        where: { id: transaction.buyerId },
        data: { status: "SUSPENDED" }
      });

      await notifyAdmin(
        "⚠ Buyer Suspended",
        `${transaction.buyer.buyerProfile?.businessName || transaction.buyer.name} suspended for overdue payment`
      );
    }
  }

  return {
    checked: overdueTransactions.length
  };
}
