import { test, expect, Page, Locator } from '@playwright/test';
import path from 'path';
import fs from 'fs';

import { signupData } from '../config/signup_data';
import { getLatestOTP } from '../config/gmail_otp';

async function getField(page: Page, label: string): Promise<Locator> {
  const fieldNames: Record<string, string> = {
    'First Name': 'firstName',
    'Last Name': 'lastName',
    'Email': 'email',
    'Phone': 'phoneNumber',
    'Password': 'password',
    'Confirm Password': 'confirmPassword',
    'Name': 'agency_name',
    'Role in Agency': 'role_in_agency',
    'Email Address': 'agency_email',
    'Website': 'agency_website',
    'Address': 'agency_address',
    'Number of Students Recruited Annually': 'students_recruited_annually',
    'Focus Area': 'focus_area',
    'Success Metrics': 'success_metrics',
    'Business Registration Number': 'business_registration_number',
    'Certification Details': 'certification_details',
  };

  const fieldName = fieldNames[label];
  if (fieldName) {
    const namedField = page.locator(`[name="${fieldName}"]`).first();
    if (await namedField.count()) return namedField;
  }

  const candidates: Locator[] = [
    page.getByLabel(label, { exact: false }).first(),
    page.getByRole('textbox', { name: label, exact: false }).first(),
    page.getByPlaceholder(label, { exact: false }).first(),
    page.locator(`input[name*="${label}" i]`).first(),
    page.locator(`textarea[name*="${label}" i]`).first(),
  ];

  for (const candidate of candidates) {
    if (await candidate.count()) return candidate;
  }

  const inputs = page.locator('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea');
  const inputDetails = await inputs.evaluateAll(elements => elements.map(element => ({
    tag: element.tagName.toLowerCase(),
    type: (element as HTMLInputElement).type || '',
    name: (element as HTMLInputElement).name || '',
    id: element.id || '',
    placeholder: (element as HTMLInputElement).placeholder || '',
    ariaLabel: element.getAttribute('aria-label') || '',
  })));

  console.log(`Could not locate field: ${label}`);
  console.log('Available input fields:', JSON.stringify(inputDetails, null, 2));
  throw new Error(`Field not found: ${label}. Check the input details printed above.`);
}

async function fillField(page: Page, label: string, value: string) {
  const field = await getField(page, label);
  await field.fill(value);
  console.log(`${label} filled`);
}

async function selectField(page: Page, label: string, value: string) {
  const accessibleField = page.getByLabel(label, { exact: false }).first();
  if (await accessibleField.count()) {
    const tagName = await accessibleField.evaluate(element => element.tagName.toLowerCase());
    if (tagName === 'select') {
      await accessibleField.selectOption({ label: value }).catch(async () => {
        await accessibleField.selectOption({ value });
      });
      console.log(`${label}: ${value}`);
      return;
    }
  }

  const selects = page.locator('select:visible');
  const selectCount = await selects.count();
  for (let i = 0; i < selectCount; i++) {
    const select = selects.nth(i);
    const options = await select.locator('option').evaluateAll(elements =>
      elements.map(option => ({
        text: (option as HTMLOptionElement).textContent?.trim() || '',
        value: (option as HTMLOptionElement).value,
      }))
    );
    const matchingOption = options.find(option =>
      option.text.toLowerCase() === value.toLowerCase() ||
      option.value.toLowerCase() === value.toLowerCase()
    );
    if (matchingOption) {
      if (matchingOption.value) await select.selectOption({ value: matchingOption.value });
      else await select.selectOption({ label: matchingOption.text });
      console.log(`${label}: ${value}`);
      return;
    }
  }

  const labelText = page.getByText(label, { exact: false }).last();
  if (await labelText.count()) {
    await labelText.click();
    const option = page.getByRole('option', { name: value, exact: true }).last();
    if (await option.count()) {
      await option.click();
      console.log(`${label}: ${value}`);
      return;
    }
    const visibleValue = page.getByText(value, { exact: true }).last();
    if (await visibleValue.count()) {
      await visibleValue.click();
      console.log(`${label}: ${value}`);
      return;
    }
  }

  const dropdownDetails = await page.locator('select').evaluateAll(elements =>
    elements.map((element, index) => ({
      index,
      name: (element as HTMLSelectElement).name,
      id: element.id,
      options: Array.from((element as HTMLSelectElement).options).map(option => ({
        text: option.text,
        value: option.value,
      })),
    }))
  );
  console.log(`${label} dropdown could not be located. Dropdown details:`, JSON.stringify(dropdownDetails, null, 2));
  throw new Error(`Dropdown not found or option not available: ${label} = ${value}`);
}

async function checkOption(page: Page, label: string) {
  const checkbox = page.getByLabel(label, { exact: false }).first();
  await expect(checkbox).toBeVisible();
  await checkbox.check();
  console.log(`${label} selected`);
}

async function clickNext(page: Page) {
  const button = page.getByRole('button', { name: /^next$/i }).first();
  await expect(button).toBeVisible();
  await button.click();
  await page.waitForTimeout(1000);
}

async function enterOTP(page: Page, otp: string) {
  const separateInputs = page.locator('input[maxlength="1"]');
  if (await separateInputs.count() >= 6) {
    for (let i = 0; i < 6; i++) await separateInputs.nth(i).fill(otp[i]);
  } else {
    const selectors = [
      'input[autocomplete="one-time-code"]',
      'input[name*="otp" i]',
      'input[id*="otp" i]',
      'input[placeholder*="otp" i]',
      'input[inputmode="numeric"][maxlength="6"]',
    ];
    let found = false;
    for (const selector of selectors) {
      const input = page.locator(selector).first();
      if (await input.count()) {
        await input.fill(otp);
        found = true;
        break;
      }
    }
    if (!found) throw new Error('OTP input field not found');
  }
  console.log('OTP entered successfully');
}

async function selectMultipleOptions(page: Page, label: string, values: string[]) {
  const accessibleField = page.getByLabel(label, { exact: false }).first();
  if (await accessibleField.count()) {
    const tagName = await accessibleField.evaluate(element => element.tagName.toLowerCase());
    if (tagName === 'select') {
      await accessibleField.selectOption(values.map(value => ({ label: value })));
      console.log(`${label} completed`);
      return;
    }
  }

  const selects = page.locator('select:visible');
  for (let i = 0; i < await selects.count(); i++) {
    const select = selects.nth(i);
    const options = await select.locator('option').evaluateAll(elements =>
      elements.map(option => ({
        text: (option as HTMLOptionElement).textContent?.trim() || '',
        value: (option as HTMLOptionElement).value,
      }))
    );
    if (values.every(value => options.some(option =>
      option.text.toLowerCase() === value.toLowerCase() || option.value.toLowerCase() === value.toLowerCase()
    ))) {
      await select.selectOption(values.map(value => {
        const match = options.find(option =>
          option.text.toLowerCase() === value.toLowerCase() || option.value.toLowerCase() === value.toLowerCase()
        )!;
        return match.value ? { value: match.value } : { label: match.text };
      }));
      console.log(`${label} completed`);
      return;
    }
  }

  const labelText = page.getByText(label, { exact: false }).last();
  await expect(labelText).toBeVisible();
  await labelText.click();
  for (const value of values) {
    const option = page.getByRole('option', { name: value, exact: true }).last();
    if (await option.count()) await option.click();
    else await page.getByText(value, { exact: true }).last().click();
  }
  console.log(`${label} completed`);
}

async function uploadBusinessDocuments(page: Page) {
  const documents = signupData.verification.businessDocuments;
  for (const document of documents) {
    const fullPath = path.resolve(process.cwd(), document);
    if (!fs.existsSync(fullPath)) throw new Error(`Document not found: ${fullPath}`);
  }

  let fileInputs = page.locator('input[type="file"]');
  if (await fileInputs.count() < documents.length) {
    const addButton = page.getByRole('button', { name: /add documents|add document/i }).first();
    if (await addButton.count()) {
      await addButton.click();
      await page.waitForTimeout(500);
    }
  }

  fileInputs = page.locator('input[type="file"]');
  const inputCount = await fileInputs.count();
  if (inputCount < documents.length) {
    throw new Error(`Expected ${documents.length} upload fields, but found ${inputCount}`);
  }

  for (let i = 0; i < documents.length; i++) {
    await fileInputs.nth(i).setInputFiles(path.resolve(process.cwd(), documents[i]));
    console.log(`Uploaded document ${i + 1}`);
  }
}

test('Complete Agent Profile Registration', async ({ page }) => {
  test.setTimeout(180000);

  if (signupData.account.phone.includes('REPLACE')) {
    throw new Error('Replace the phone number in signup_data.ts before running.');
  }

  await page.goto('https://authorized-partner.vercel.app/register');
  console.log('Registration page opened');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
  console.log('Current URL:', page.url());
  console.log('Page text:', await page.locator('body').innerText());

  await page.screenshot({ path: 'registration-page-debug.png', fullPage: true });
  const termsCheckbox = page.getByRole('checkbox').first();
  await expect(termsCheckbox).toBeVisible();
  await termsCheckbox.check();

  const continueButton = page.getByRole('button', { name: /^continue$/i });
  await expect(continueButton).toBeVisible();
  await continueButton.click();
  await expect(page.locator('input').first()).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(500);
  console.log('Account setup form opened');

  console.log('Account form fields:', JSON.stringify(
    await page.locator('input, textarea, select').evaluateAll(elements => elements.map(element => ({
      tag: element.tagName.toLowerCase(),
      type: (element as HTMLInputElement).type || '',
      name: (element as HTMLInputElement).name || '',
      id: element.id || '',
      placeholder: (element as HTMLInputElement).placeholder || '',
      ariaLabel: element.getAttribute('aria-label') || '',
    }))), null, 2
  ));
  await page.screenshot({ path: 'account-setup-debug.png', fullPage: true });

  await fillField(page, 'First Name', signupData.account.firstName);
  await fillField(page, 'Last Name', signupData.account.lastName);
  await fillField(page, 'Email', signupData.account.email);
  await fillField(page, 'Phone', signupData.account.phone);
  await fillField(page, 'Password', signupData.account.password);
  await fillField(page, 'Confirm Password', signupData.account.confirmPassword);

  const otpRequestedAt = Date.now();
  await clickNext(page);
  await page.waitForTimeout(1500);
  const accountText = await page.locator('body').innerText();
  if (/already registered|already exists|email.*taken|phone.*taken/i.test(accountText)) {
    throw new Error('Email or phone number is already registered. Use unused details.');
  }

  console.log('Account details submitted');
  console.log('Waiting for Gmail verification OTP...');
  const otp = await getLatestOTP('no-reply@theauthorizedpartner.com', 60000, otpRequestedAt);
  await enterOTP(page, otp);

  const verifyButton = page.getByRole('button', { name: /verify|confirm/i }).first();
  if (await verifyButton.isVisible().catch(() => false)) await verifyButton.click();

  await expect(page.getByText('About your Agency', { exact: false })).toBeVisible({ timeout: 20000 });
  console.log('OTP verification completed. Agency Details page opened.');
  await page.screenshot({ path: 'agency-details-debug.png', fullPage: true });

  console.log('Filling Agency Details...');
  await fillField(page, 'Name', signupData.agency.name);
  await fillField(page, 'Role in Agency', signupData.agency.role);
  await fillField(page, 'Email Address', signupData.agency.emailAddress);
  await fillField(page, 'Website', signupData.agency.website);
  await fillField(page, 'Address', signupData.agency.address);
  await selectField(page, 'Region of Operation', signupData.agency.regionOfOperation);
  console.log('Agency Details completed');
  await clickNext(page);

  console.log('Filling Experience and Performance Metrics...');
  await selectField(page, 'Years of Experience', signupData.experience.yearsOfExperience);
  await fillField(page, 'Number of Students Recruited Annually', signupData.experience.studentsRecruitedAnnually);
  await fillField(page, 'Focus Area', signupData.experience.focusArea);
  await fillField(page, 'Success Metrics', signupData.experience.successMetrics);
  for (const service of signupData.experience.servicesProvided) await checkOption(page, service);
  console.log('Professional Experience completed');
  await clickNext(page);

  console.log('Filling Verification and Preferences...');
  await fillField(page, 'Business Registration Number', signupData.verification.businessRegistrationNumber);
  await selectMultipleOptions(page, 'Preferred Countries', signupData.verification.preferredCountries);
  for (const institution of signupData.verification.preferredInstitutionTypes) await checkOption(page, institution);
  await fillField(page, 'Certification Details', signupData.verification.certificationDetails);
  await uploadBusinessDocuments(page);
  console.log('Verification and Preferences completed');

  const submitButton = page.getByRole('button', { name: /submit|complete registration|finish/i }).last();
  await expect(submitButton).toBeVisible();
  await submitButton.click();
  console.log('Final submission clicked');

  await expect(page.getByText(
    /registration successful|successfully registered|account created|submitted successfully|thank you/i
  ).first()).toBeVisible({ timeout: 20000 });
  console.log('AGENT PROFILE REGISTRATION COMPLETED');
  await page.screenshot({ path: 'signup-completed.png', fullPage: true });
});
