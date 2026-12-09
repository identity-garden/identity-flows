export class OAuthScope {
  private constructor(readonly value: string) {}

  static of(value: string): OAuthScope {
    if (value.length === 0 || /\s/u.test(value)) {
      throw new Error("OAuth scope must be a non-empty value without whitespace");
    }
    return new OAuthScope(value);
  }
}

export class RequestedScopes {
  private constructor(private readonly scopes: readonly OAuthScope[]) {}

  static of(...values: string[]): RequestedScopes {
    if (values.length === 0) {
      throw new Error("At least one OAuth scope must be requested");
    }
    return new RequestedScopes(values.map(OAuthScope.of));
  }

  serialize(): string {
    return this.scopes.map((scope) => scope.value).join(" ");
  }

  values(): readonly OAuthScope[] {
    return this.scopes;
  }
}

export class GrantedScopes {
  private constructor(private readonly scopes: ReadonlySet<string>) {}

  static fromTokenResponse(value: string | undefined, requested: RequestedScopes): GrantedScopes {
    const values = value === undefined
      ? requested.values().map((scope) => scope.value)
      : value.split(" ").filter(Boolean);
    return new GrantedScopes(new Set(values));
  }

  static of(...values: string[]): GrantedScopes {
    return new GrantedScopes(new Set(values.map((value) => OAuthScope.of(value).value)));
  }

  contains(required: OAuthScope): boolean {
    return this.scopes.has(required.value);
  }

  values(): readonly string[] {
    return [...this.scopes];
  }
}
