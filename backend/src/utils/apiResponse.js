export class ApiResponse {
  static success(data = null, message = 'Success', statusCode = 200) {
    return { success: true, message, data };
  }

  static error(message = 'Error', statusCode = 500, errors = null) {
    const response = { success: false, message };
    if (errors) response.errors = errors;
    return response;
  }

  static paginated(data, page, limit, total) {
    const totalPages = Math.ceil(total / limit);
    return {
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
}
