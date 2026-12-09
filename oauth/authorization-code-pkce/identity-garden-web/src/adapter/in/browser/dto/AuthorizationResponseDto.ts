export interface AuthorizationResponseDto {
  code?: string;
  state?: string;
  iss?: string;
  error?: string;
  errorDescription?: string;
}

export function authorizationResponseDto(url: URL): AuthorizationResponseDto {
  const value = (name: string): string | undefined => {
    const values = url.searchParams.getAll(name);
    if (values.length > 1) {
      throw new Error(`Authorization response contains duplicate ${name} parameters`);
    }
    return values[0];
  };
  return {
    code: value("code"),
    state: value("state"),
    iss: value("iss"),
    error: value("error"),
    errorDescription: value("error_description"),
  };
}
