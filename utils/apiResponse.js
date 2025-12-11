export const apiSuccess = (res, message, data = {}, status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
};

export const apiError = (res, message, status = 400, errors = null) => {
  return res.status(status).json({
    success: false,
    message,
    errors,
  });
};