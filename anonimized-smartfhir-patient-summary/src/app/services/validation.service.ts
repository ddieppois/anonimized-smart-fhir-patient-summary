import {Injectable} from '@angular/core';
import {AbstractControl, ValidationErrors} from '@angular/forms';

@Injectable({
  providedIn: 'root',
})
export class ValidationService {
  /**
   * Name validation pattern: Allows letters, spaces, apostrophes, hyphens, and periods.
   */
  readonly namePattern: RegExp = /^[a-zA-Z\s'.-]+$/;
  readonly numbersPattern: RegExp = /^\d+$/;

  /**
   * Checks if a form control is invalid, touched, or dirty.
   */
  isInvalid(control: AbstractControl | null): boolean {
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  /**
   * Returns a user-friendly error message for a form control.
   */
  getErrorMessage(control: AbstractControl | null, fieldName: string): string {
    if (!control) return '';
    if (control.hasError('required')) {
      return `${fieldName.replace(/([A-Z])/g, ' $1')} is required.`;
    }
    if (control.hasError('email')) {
      return 'Invalid email format.';
    }
    if (control.hasError('invalidPhone')) {
      return 'Invalid phone number. Use (123) 456-7890 format.';
    }
    if (control.hasError('invalidPostalCode')) {
      return 'Invalid postal code. Use format K1A 0B1.';
    }
    if (control.hasError('pattern')) {
      return 'Invalid format.';
    }
    return 'Invalid input.';
  }

  /**
   * Validator for Canadian phone numbers in the format (123) 456-7890.
   */
  canadianPhoneValidator(control: AbstractControl): ValidationErrors | null {
    const phoneRegex = /^\(\d{3}\)\s\d{3}-\d{4}$/; // Matches (123) 456-7890
    return control.value && !phoneRegex.test(control.value) ? {invalidPhone: true} : null;
  }

  /**
   * Validator for Canadian postal codes.
   */
  canadianPostalCodeValidator(control: AbstractControl): ValidationErrors | null {
    const postalCodeRegex = /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/;
    return control.value && !postalCodeRegex.test(control.value) ? {invalidPostalCode: true} : null;
  }

  formatPhoneNumber(phone: string): string {
    const digits = phone.replace(/\D/g, ''); // Remove all non-digit characters

    if (digits.length <= 3) {
      return `(${digits}`;
    } else if (digits.length <= 6) {
      return `(${digits.substring(0, 3)}) ${digits.substring(3)}`;
    } else if (digits.length <= 10) {
      return `(${digits.substring(0, 3)}) ${digits.substring(3, 6)}-${digits.substring(6)}`;
    } else {
      // For numbers longer than 10 digits, truncate and format as (123) 456-7890
      return `(${digits.substring(0, 3)}) ${digits.substring(3, 6)}-${digits.substring(6, 10)}`;
    }
  }
}
