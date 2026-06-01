

function success(res, data, statusCode = 200, meta = null) {
  const body = { status: statusCode,success:true, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}


function paginated(res, items, total, page, limit) {
  return res.status(200).json({
    status: 200,
    data: items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  });
}


function created(res, data) {
  return success(res, data, 201);
}


function noContent(res) {
  return res.status(204).send();
}

export { success, paginated, created, noContent };
