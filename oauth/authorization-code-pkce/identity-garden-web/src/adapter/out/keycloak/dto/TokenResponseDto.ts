export interface TokenResponseDto {
  access_token: string;
  id_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export interface OAuthErrorDto {
  error: string;
  error_description?: string;
}
