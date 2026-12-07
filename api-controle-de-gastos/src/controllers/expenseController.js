import prisma from "../lib/prisma.js";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parsePositiveInt(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const parsed = Number.parseInt(value.trim(), 10);
    return parsed > 0 ? parsed : null;
  }
  return null;
}

function parseDateOnly(dateStr) {
  if (typeof dateStr !== "string" || !DATE_REGEX.test(dateStr.trim())) {
    return null;
  }

  const [yearStr, monthStr, dayStr] = dateStr.trim().split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

async function validateExpensePayload(body) {
  const { description, amount, date, categoryId } = body ?? {};
  const errors = [];

  if (typeof description !== "string" || description.trim().length === 0) {
    errors.push("O campo 'description' é obrigatório.");
  } else if (description.trim().length > 100) {
    errors.push("O campo 'description' deve ter no máximo 100 caracteres.");
  }

  const numericAmount =
    typeof amount === "number"
      ? amount
      : typeof amount === "string" && amount.trim() !== ""
      ? Number(amount)
      : NaN;

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    errors.push("O campo 'amount' deve ser um número maior que zero.");
  }

  const parsedDate = parseDateOnly(date);
  if (!parsedDate) {
    errors.push("O campo 'date' deve ser uma data válida no formato AAAA-MM-DD.");
  }

  const parsedCategoryId = parsePositiveInt(categoryId);
  if (!parsedCategoryId) {
    errors.push("O campo 'categoryId' deve ser o ID de uma categoria existente.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const categoryExists = await prisma.category.findUnique({
    where: { id: parsedCategoryId },
    select: { id: true },
  });

  if (!categoryExists) {
    return {
      valid: false,
      errors: ["A categoria informada em 'categoryId' não existe."],
    };
  }

  return {
    valid: true,
    data: {
      description: description.trim(),
      amount: numericAmount,
      date: parsedDate,
      categoryId: parsedCategoryId,
    },
  };
}

export async function listExpenses(req, res) {
  const { categoryId } = req.query;
  const where = {
    userId: req.user.id,
  };

  if (categoryId !== undefined) {
    const parsedCategoryId = parsePositiveInt(categoryId);
    if (!parsedCategoryId) {
      return res.status(400).json({
        error: "Parâmetro 'categoryId' inválido.",
      });
    }
    where.categoryId = parsedCategoryId;
  }

  const expenses = await prisma.expense.findMany({
    where,
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: [{ date: "desc" }, { id: "desc" }],
  });

  return res.status(200).json(expenses);
}

export async function getExpenseById(req, res) {
  const expenseId = parsePositiveInt(req.params.id);

  if (!expenseId) {
    return res.status(404).json({
      error: "Despesa não encontrada.",
    });
  }

  const expense = await prisma.expense.findFirst({
    where: {
      id: expenseId,
      userId: req.user.id,
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!expense) {
    return res.status(404).json({
      error: "Despesa não encontrada.",
    });
  }

  return res.status(200).json(expense);
}

export async function createExpense(req, res) {
  const validation = await validateExpensePayload(req.body);

  if (!validation.valid) {
    return res.status(400).json({
      error: "Dados da despesa inválidos.",
      details: validation.errors,
    });
  }

  const created = await prisma.expense.create({
    data: {
      ...validation.data,
      userId: req.user.id,
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return res.status(201).json(created);
}

export async function updateExpense(req, res) {
  const expenseId = parsePositiveInt(req.params.id);

  if (!expenseId) {
    return res.status(404).json({
      error: "Despesa não encontrada.",
    });
  }

  const existing = await prisma.expense.findFirst({
    where: {
      id: expenseId,
      userId: req.user.id,
    },
    select: { id: true },
  });

  if (!existing) {
    return res.status(404).json({
      error: "Despesa não encontrada.",
    });
  }

  const validation = await validateExpensePayload(req.body);

  if (!validation.valid) {
    return res.status(400).json({
      error: "Dados da despesa inválidos.",
      details: validation.errors,
    });
  }

  const updated = await prisma.expense.update({
    where: { id: expenseId },
    data: validation.data,
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return res.status(200).json(updated);
}

export async function deleteExpense(req, res) {
  const expenseId = parsePositiveInt(req.params.id);

  if (!expenseId) {
    return res.status(404).json({
      error: "Despesa não encontrada.",
    });
  }

  const existing = await prisma.expense.findFirst({
    where: {
      id: expenseId,
      userId: req.user.id,
    },
    select: { id: true },
  });

  if (!existing) {
    return res.status(404).json({
      error: "Despesa não encontrada.",
    });
  }

  await prisma.expense.delete({
    where: { id: expenseId },
  });

  return res.status(204).send();
}