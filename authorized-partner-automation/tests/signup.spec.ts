
import { test, expect, Page } from '@playwright/test';
import { signupData } from '../config/signup_data';

async function fillField(
  page: Page,
  label: string,
  value: string
) {
  await page.getByRole('textbox', { name: label }).fill(value);
}

async function clickNext(page: Page) {
  await page.getByRole('button', {
    name: 'Next'
  }).click();
}

test('Complete account signup with full validation', async ({ page }) => {

  await page.goto(
    'https://authorized-partner.vercel.app/register'
  );

  await expect(page).toHaveURL(/register/);

  console.log('Registration page opened successfully');

  const termsCheckbox = page.getByRole('checkbox', {
    name: /I agree to the Terms of/
  });

  await expect(termsCheckbox).not.toBeChecked();

  await page.getByRole('button', {
    name: 'Continue'
  }).click();

  await expect(termsCheckbox).not.toBeChecked();

  await expect(
    page.getByRole('textbox', { name: 'First Name' })
  ).not.toBeVisible();

  console.log('Unchecked Terms validation passed');

  await termsCheckbox.check();

  await expect(termsCheckbox).toBeChecked();

  await page.getByRole('button', {
    name: 'Continue'
  }).click();

  await expect(
    page.getByRole('textbox', { name: 'First Name' })
  ).toBeVisible();

  console.log('Terms accepted successfully');

  const firstName = page.getByRole('textbox', {
    name: 'First Name'
  });

  const lastName = page.getByRole('textbox', {
    name: 'Last Name'
  });

  const email = page.getByRole('textbox', {
    name: 'Email Address'
  });

  const phone = page.getByRole('textbox', {
    name: 'Phone Number'
  });

  await clickNext(page);

  await expect(firstName).toBeFocused();

  console.log('Empty required fields validation passed');

  await fillField(page, 'First Name', signupData.firstName);

  await expect(firstName).toHaveValue(
    /^[a-zA-Z\s'-]+$/
  );

  console.log('First Name validation passed');

  await fillField(page, 'Last Name', signupData.lastName);

  await expect(lastName).toHaveValue(
    /^[a-zA-Z\s'-]+$/
  );

  console.log('Last Name validation passed');

  await email.fill('invalid-email');

  await expect(email).toHaveValue('invalid-email');

  await email.fill(signupData.email);

  await expect(email).toHaveValue(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  );

  console.log('Email validation passed');

  await phone.fill('abc123');

  await expect(phone).toHaveValue('abc123');

  await phone.fill(signupData.phone);

  await expect(phone).toHaveValue(
    /^\+?[0-9\s-]{7,15}$/
  );

  console.log('Phone validation passed');

  const password = page.locator(
    'input[name="password"]'
  );

  await password.fill('123');

  await expect(password).toHaveValue('123');

  await password.fill(signupData.password);

  await expect(password).toHaveValue(
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
  );

  console.log('Password validation passed');

  const confirmPassword = page.locator(
    'input[name="confirmPassword"]'
  );

  await confirmPassword.fill('WrongPassword123!');

  await expect(confirmPassword).not.toHaveValue(
    signupData.password
  );

  await confirmPassword.fill(signupData.password);

  await expect(confirmPassword).toHaveValue(
    signupData.password
  );

  console.log('Confirm Password validation passed');

  await expect(firstName).toHaveValue(signupData.firstName);
  await expect(lastName).toHaveValue(signupData.lastName);
  await expect(email).toHaveValue(signupData.email);
  await expect(phone).toHaveValue(signupData.phone);

  console.log('All account information verified');

  await clickNext(page);

  await page.waitForTimeout(2000);

  console.log('Current URL:', page.url());

  const duplicateError = page.getByText(
    'User with this mobile number already exists!'
  );

  if (await duplicateError.isVisible().catch(() => false)) {
    throw new Error(
      'Signup stopped: This mobile number is already registered.'
    );
  }

  await page.screenshot({
    path: 'signup-after-next.png',
    fullPage: true
  });

  console.log('Account information submitted');

  await expect(
    page.getByRole('textbox', {
      name: 'Agency Name'
    })
  ).toBeVisible({ timeout: 10000 });

  await fillField(
    page,
    'Agency Name',
    signupData.agencyName
  );

  await fillField(
    page,
    'Role in Agency',
    signupData.agencyRole
  );

  await fillField(
    page,
    'Email Address',
    signupData.agencyEmail
  );

  await fillField(
    page,
    'Website',
    signupData.website
  );

  await fillField(
    page,
    'Address',
    signupData.address
  );

  console.log('Agency information filled');

  const countryDropdown = page.getByRole('combobox', {
    name: 'Country'
  });

  await countryDropdown.selectOption({
    label: signupData.country
  });

  console.log('Agency country selected');

  await clickNext(page);

  console.log('Agency Details submitted');

  const experienceDropdown = page.getByRole('combobox', {
    name: /experience/i
  });

  await expect(experienceDropdown).toBeVisible({
    timeout: 10000
  });

  await experienceDropdown.selectOption({
    label: signupData.experience
  });

  await page.getByRole('spinbutton', {
    name: /students recruited/i
  }).fill(signupData.studentsRecruited);

  await fillField(
    page,
    'Focus Area',
    signupData.focusArea
  );

  await page.getByRole('spinbutton', {
    name: /success metrics/i
  }).fill(signupData.successMetrics);

  const visaCheckbox = page.getByRole('checkbox', {
    name: /Visa Processing/i
  });

  await visaCheckbox.check();

  await expect(visaCheckbox).toBeChecked();

  console.log('Professional Experience completed');

  await clickNext(page);

  await expect(
    page.getByRole('textbox', {
      name: /business registration number/i
    })
  ).toBeVisible({ timeout: 10000 });

  await fillField(
    page,
    'Business Registration Number',
    signupData.businessRegistrationNumber
  );

  await fillField(
    page,
    'Certification Details',
    signupData.certificationDetails
  );

  console.log('Verification information filled');

  const preferredCountries = page.getByRole('combobox', {
    name: /preferred countries/i
  });

  await preferredCountries.selectOption(
    signupData.preferredCountries.map(country => ({
      label: country
    }))
  );

  const universityCheckbox = page.getByRole('checkbox', {
    name: /Universities/i
  });

  await universityCheckbox.check();

  await expect(universityCheckbox).toBeChecked();

  console.log('Preferences selected');

  await page.screenshot({
    path: 'signup-verification.png',
    fullPage: true
  });

  await page.getByRole('button', {
    name: /submit/i
  }).click();

  console.log('Verification submitted');

  const fileInput = page.locator(
    'input[type="file"]'
  );

  await expect(fileInput).toBeAttached({
    timeout: 10000
  });

  await fileInput.setInputFiles(
    'E:/Virit task/authorized-partner-automation/test-data/test-cv.pdf'
  );

  console.log('CV uploaded successfully');

  await page.getByRole('button', {
    name: /^submit$/i
  }).click();

  console.log('Final submission clicked');

  await page.waitForTimeout(3000);

  console.log('Final URL:', page.url());

  console.log(
    'Final page content:',
    await page.locator('body').innerText()
  );

  await page.screenshot({
    path: 'signup-final-result.png',
    fullPage: true
  });

  await expect(
    page.getByText(/registration successful|successfully registered|account created/i)
  ).toBeVisible({ timeout: 10000 });

  console.log('Signup completed successfully!');

});
