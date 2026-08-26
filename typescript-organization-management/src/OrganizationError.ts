/**
 * Represents a errors in the organization management system.
 */
export class OrganizationError extends Error {
  /**
   * Creates an OrganizationError.
   *
   * @param message - Description of the business-rule violation.
   */
  public constructor(message: string) {
    super(message);

    this.name = "OrganizationError";
  }
}