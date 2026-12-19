# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: authorized-partner-automation\tests\signup.spec.ts >> Complete account signup with full validation
- Location: authorized-partner-automation\tests\signup.spec.ts:19:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('textbox', { name: 'Agency Name' })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('textbox', { name: 'Agency Name' }) with timeout 10000ms
  - waiting for getByRole('textbox', { name: 'Agency Name' })

```

```yaml
- region "Notifications (F8)":
  - list
- link "logo":
  - /url: /
  - img "logo"
- img
- text: Go to Login
- heading "Complete Your Agent Profile in Steps" [level=2]
- text: 1. Set up your Account 2. Agency Details 3. Professional Experience 4. Verification and Preferences
- img
- heading "Email Verification code" [level=2]
- heading "We sent a 6-digit email verification code to your email. Enter the code to proceed" [level=3]
- text: "0"
- separator
- text: "7"
- separator
- text: "0"
- separator
- text: "5"
- separator
- text: "9"
- separator
- textbox: "07059"
- button "Verify Code"
- text: Didn't recieve a code? Resend Code in 49s
- alert
```

# Test source

```ts
  91  |   await fillField(page, 'Last Name', signupData.lastName);
  92  | 
  93  |   await expect(lastName).toHaveValue(
  94  |     /^[a-zA-Z\s'-]+$/
  95  |   );
  96  | 
  97  |   console.log('Last Name validation passed');
  98  | 
  99  |   await email.fill('invalid-email');
  100 | 
  101 |   await expect(email).toHaveValue('invalid-email');
  102 | 
  103 |   await email.fill(signupData.email);
  104 | 
  105 |   await expect(email).toHaveValue(
  106 |     /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  107 |   );
  108 | 
  109 |   console.log('Email validation passed');
  110 | 
  111 |   await phone.fill('abc123');
  112 | 
  113 |   await expect(phone).toHaveValue('abc123');
  114 | 
  115 |   await phone.fill(signupData.phone);
  116 | 
  117 |   await expect(phone).toHaveValue(
  118 |     /^\+?[0-9\s-]{7,15}$/
  119 |   );
  120 | 
  121 |   console.log('Phone validation passed');
  122 | 
  123 |   const password = page.locator(
  124 |     'input[name="password"]'
  125 |   );
  126 | 
  127 |   await password.fill('123');
  128 | 
  129 |   await expect(password).toHaveValue('123');
  130 | 
  131 |   await password.fill(signupData.password);
  132 | 
  133 |   await expect(password).toHaveValue(
  134 |     /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
  135 |   );
  136 | 
  137 |   console.log('Password validation passed');
  138 | 
  139 |   const confirmPassword = page.locator(
  140 |     'input[name="confirmPassword"]'
  141 |   );
  142 | 
  143 |   await confirmPassword.fill('WrongPassword123!');
  144 | 
  145 |   await expect(confirmPassword).not.toHaveValue(
  146 |     signupData.password
  147 |   );
  148 | 
  149 |   await confirmPassword.fill(signupData.password);
  150 | 
  151 |   await expect(confirmPassword).toHaveValue(
  152 |     signupData.password
  153 |   );
  154 | 
  155 |   console.log('Confirm Password validation passed');
  156 | 
  157 |   await expect(firstName).toHaveValue(signupData.firstName);
  158 |   await expect(lastName).toHaveValue(signupData.lastName);
  159 |   await expect(email).toHaveValue(signupData.email);
  160 |   await expect(phone).toHaveValue(signupData.phone);
  161 | 
  162 |   console.log('All account information verified');
  163 | 
  164 |   await clickNext(page);
  165 | 
  166 |   await page.waitForTimeout(2000);
  167 | 
  168 |   console.log('Current URL:', page.url());
  169 | 
  170 |   const duplicateError = page.getByText(
  171 |     'User with this mobile number already exists!'
  172 |   );
  173 | 
  174 |   if (await duplicateError.isVisible().catch(() => false)) {
  175 |     throw new Error(
  176 |       'Signup stopped: This mobile number is already registered.'
  177 |     );
  178 |   }
  179 | 
  180 |   await page.screenshot({
  181 |     path: 'signup-after-next.png',
  182 |     fullPage: true
  183 |   });
  184 | 
  185 |   console.log('Account information submitted');
  186 | 
  187 |   await expect(
  188 |     page.getByRole('textbox', {
  189 |       name: 'Agency Name'
  190 |     })
> 191 |   ).toBeVisible({ timeout: 10000 });
      |     ^ Error: expect(locator).toBeVisible() failed
  192 | 
  193 |   await fillField(
  194 |     page,
  195 |     'Agency Name',
  196 |     signupData.agencyName
  197 |   );
  198 | 
  199 |   await fillField(
  200 |     page,
  201 |     'Role in Agency',
  202 |     signupData.agencyRole
  203 |   );
  204 | 
  205 |   await fillField(
  206 |     page,
  207 |     'Email Address',
  208 |     signupData.agencyEmail
  209 |   );
  210 | 
  211 |   await fillField(
  212 |     page,
  213 |     'Website',
  214 |     signupData.website
  215 |   );
  216 | 
  217 |   await fillField(
  218 |     page,
  219 |     'Address',
  220 |     signupData.address
  221 |   );
  222 | 
  223 |   console.log('Agency information filled');
  224 | 
  225 |   const countryDropdown = page.getByRole('combobox', {
  226 |     name: 'Country'
  227 |   });
  228 | 
  229 |   await countryDropdown.selectOption({
  230 |     label: signupData.country
  231 |   });
  232 | 
  233 |   console.log('Agency country selected');
  234 | 
  235 |   await clickNext(page);
  236 | 
  237 |   console.log('Agency Details submitted');
  238 | 
  239 |   const experienceDropdown = page.getByRole('combobox', {
  240 |     name: /experience/i
  241 |   });
  242 | 
  243 |   await expect(experienceDropdown).toBeVisible({
  244 |     timeout: 10000
  245 |   });
  246 | 
  247 |   await experienceDropdown.selectOption({
  248 |     label: signupData.experience
  249 |   });
  250 | 
  251 |   await page.getByRole('spinbutton', {
  252 |     name: /students recruited/i
  253 |   }).fill(signupData.studentsRecruited);
  254 | 
  255 |   await fillField(
  256 |     page,
  257 |     'Focus Area',
  258 |     signupData.focusArea
  259 |   );
  260 | 
  261 |   await page.getByRole('spinbutton', {
  262 |     name: /success metrics/i
  263 |   }).fill(signupData.successMetrics);
  264 | 
  265 |   const visaCheckbox = page.getByRole('checkbox', {
  266 |     name: /Visa Processing/i
  267 |   });
  268 | 
  269 |   await visaCheckbox.check();
  270 | 
  271 |   await expect(visaCheckbox).toBeChecked();
  272 | 
  273 |   console.log('Professional Experience completed');
  274 | 
  275 |   await clickNext(page);
  276 | 
  277 |   await expect(
  278 |     page.getByRole('textbox', {
  279 |       name: /business registration number/i
  280 |     })
  281 |   ).toBeVisible({ timeout: 10000 });
  282 | 
  283 |   await fillField(
  284 |     page,
  285 |     'Business Registration Number',
  286 |     signupData.businessRegistrationNumber
  287 |   );
  288 | 
  289 |   await fillField(
  290 |     page,
  291 |     'Certification Details',
```