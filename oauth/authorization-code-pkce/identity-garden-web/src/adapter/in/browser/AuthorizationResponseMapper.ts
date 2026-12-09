import {
  AuthorizationCode,
  AuthorizationResponseIssuer,
  type AuthorizationResponse,
} from "../../../application/model/AuthorizationResponse";
import { OAuthState } from "../../../domain/OAuthState";
import { authorizationResponseDto } from "./dto/AuthorizationResponseDto";

export function authorizationResponseFrom(url: URL): AuthorizationResponse {
  const dto = authorizationResponseDto(url);
  const hasSuccessParameters = dto.code !== undefined;
  if (dto.error !== undefined) {
    if (hasSuccessParameters) {
      throw new Error("Authorization response contains both success and error parameters");
    }
    if (dto.state === undefined || dto.iss === undefined) {
      throw new Error("Authorization error response is missing state or issuer");
    }
    return {
      outcome: "error",
      error: dto.error,
      description: dto.errorDescription,
      state: OAuthState.restore(dto.state),
      issuer: new AuthorizationResponseIssuer(dto.iss),
    };
  }
  if (dto.code === undefined || dto.state === undefined || dto.iss === undefined) {
    throw new Error("Authorization response is missing code, state, or issuer");
  }
  return {
    outcome: "success",
    code: new AuthorizationCode(dto.code),
    state: OAuthState.restore(dto.state),
    issuer: new AuthorizationResponseIssuer(dto.iss),
  };
}
