import type { Prisma } from '#/generated/prisma/client';

// Goals and expense payers reference members with RESTRICT, so a cascade from the group can't delete them.
export const deleteGroupRows = async (
  tx: Prisma.TransactionClient,
  groupId: string,
) => {
  const attachments = await tx.expense.findMany({
    where: { groupId, attachment: { not: null } },
    select: { attachment: true },
  });
  await tx.expenseParticipant.deleteMany({ where: { expense: { groupId } } });
  await tx.expense.deleteMany({ where: { groupId } });
  await tx.goal.deleteMany({ where: { groupId } });
  await tx.expenseCategory.deleteMany({ where: { groupId } });
  await tx.groupMember.deleteMany({ where: { groupId } });
  await tx.group.delete({ where: { id: groupId } });
  return attachments.flatMap((expense) =>
    expense.attachment ? [expense.attachment] : [],
  );
};
