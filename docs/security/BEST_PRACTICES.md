# Security Best Practices

This document outlines security best practices for developers using the Upsylon Vue.js 3 DDD Template.

## Table of Contents

- [Environment Configuration](#environment-configuration)
- [API Security](#api-security)
- [Data Validation](#data-validation)
- [Error Handling](#error-handling)
- [Content Security Policy](#content-security-policy)
- [Docker Security](#docker-security)
- [Dependency Management](#dependency-management)
- [Code Quality](#code-quality)

---

## Environment Configuration

### ✅ Do's

```typescript
// ✅ Use validated environment variables
import { env } from '@/config/env'

const apiUrl = env.VITE_API_URL
```

```bash
# ✅ Use .env.example as template
cp .env.example .env
```

### ❌ Don'ts

```typescript
// ❌ Don't hardcode configuration
const apiUrl = 'https://api.example.com'

// ❌ Don't use import.meta.env directly without validation
const apiUrl = import.meta.env.VITE_API_URL
```

### Best Practices

1. **Never commit `.env` files** - Always add to `.gitignore`
2. **Use different credentials per environment** - dev, staging, production
3. **Validate at startup** - Use Zod schemas to validate all env vars
4. **Document all variables** - Keep `.env.example` up to date
5. **Rotate secrets regularly** - Especially in production

---

## API Security

### ✅ Do's

```typescript
// ✅ Always validate API responses
import { PostArraySchema } from '@/shared/validation/schemas'

const response = await fetch(url)
const data = await response.json()
const validatedData = PostArraySchema.parse(data)
```

```typescript
// ✅ Use custom errors for better error handling
import { ApiError } from '@/shared/errors/ApiError'

if (!response.ok) {
  throw new ApiError(`HTTP ${response.status}`, response.status, 'User-friendly message')
}
```

### ❌ Don'ts

```typescript
// ❌ Don't trust API data without validation
const data = (await response.json()) as MyType

// ❌ Don't expose technical details in errors
throw new Error(`API failed: ${response.statusText}`)
```

### Best Practices

1. **Always use HTTPS** - Never send sensitive data over HTTP
2. **Validate all responses** - Use Zod schemas for runtime validation
3. **Set timeouts** - Prevent hanging requests
4. **Handle errors gracefully** - Use custom error classes
5. **Log securely** - Don't log sensitive data

---

## Data Validation

### Creating Validation Schemas

```typescript
// src/shared/validation/schemas.ts
import { z } from 'zod'

export const UserSchema = z.object({
  id: z.number().int().positive(),
  email: z.string().email(),
  name: z.string().min(1).max(100),
  age: z.number().int().min(0).max(150).optional(),
})

export type ValidatedUser = z.infer<typeof UserSchema>
```

### Using Validation

```typescript
// ✅ Validate before using data
const result = UserSchema.safeParse(rawData)

if (!result.success) {
  Logger.error('Validation failed', { error: result.error })
  throw new ValidationError('Invalid user data')
}

const user = result.data // Type-safe!
```

### Best Practices

1. **Validate at boundaries** - API responses, user input, external data
2. **Use strict schemas** - Define min/max lengths, formats, etc.
3. **Provide good error messages** - Help users fix validation errors
4. **Don't trust the client** - Always validate on the server too
5. **Use TypeScript** - Combine runtime and compile-time validation

---

## Error Handling

### Custom Error Classes

```typescript
// ✅ Use custom errors
import { ApiError, ValidationError } from '@/shared/errors/ApiError'

// API errors
throw new ApiError('Technical message for logs', 404, 'User-friendly message')

// Validation errors
throw new ValidationError('Technical validation details', 'Les données sont invalides')
```

### Logging Errors

```typescript
// ✅ Use the Logger utility
import { Logger } from '@/shared/utils/logger'

try {
  // ... code
} catch (error) {
  Logger.error('Operation failed', {
    operation: 'fetchUsers',
    error: error instanceof Error ? error.message : 'Unknown error',
  })
  throw error
}
```

### Best Practices

1. **Separate technical and user messages** - Log details, show friendly messages
2. **Don't leak information** - Never expose stack traces to users
3. **Log contextual information** - Include relevant data for debugging
4. **Use appropriate log levels** - error, warn, info, debug
5. **Monitor in production** - Use services like Sentry

---

## Content Security Policy

### Understanding CSP

The template includes CSP headers in both `index.html` (development) and `nginx.conf` (production).

```nginx
# Production CSP (nginx.conf)
add_header Content-Security-Policy "
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://your-api.com;
  frame-ancestors 'none';
" always;
```

### Customizing CSP

When adding new external resources:

1. **Update `connect-src`** for new API endpoints
2. **Update `img-src`** for external images
3. **Update `font-src`** for external fonts
4. **Test thoroughly** - Check browser console for violations

### Best Practices

1. **Start strict, then relax** - Begin with `'self'` and add as needed
2. **Avoid `unsafe-inline`** - Use nonces or hashes in production
3. **Monitor violations** - Set up CSP reporting
4. **Test in development** - Fix violations before production
5. **Document changes** - Explain why each directive is needed

---

## Docker Security

### Secure Dockerfile

The template uses security best practices:

```dockerfile
# ✅ Specific image tags
FROM node:20.11.0-alpine3.19

# ✅ Non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
USER nodejs

# ✅ Non-privileged port
EXPOSE 8080
```

### Best Practices

1. **Use specific tags** - Never use `latest` in production
2. **Run as non-root** - Create and use a dedicated user
3. **Scan for vulnerabilities** - Use Trivy or similar tools
4. **Minimize layers** - Combine RUN commands when possible
5. **Use multi-stage builds** - Keep production images small
6. **Update regularly** - Keep base images up to date

---

## Dependency Management

### Regular Audits

```bash
# Check for vulnerabilities
pnpm audit

# Fix automatically when possible
pnpm audit --fix

# Check for outdated packages
pnpm outdated
```

### Dependabot Configuration

The template includes Dependabot for automated updates:

```yaml
# .github/dependabot.yml
updates:
  - package-ecosystem: 'npm'
    schedule:
      interval: 'weekly'
```

### Best Practices

1. **Run audits regularly** - At least weekly
2. **Review updates promptly** - Don't let PRs pile up
3. **Test before merging** - Ensure updates don't break functionality
4. **Pin major versions** - Use `^` for minor/patch updates
5. **Monitor security advisories** - Subscribe to GitHub security alerts

---

## Code Quality

### TypeScript Configuration

```json
// tsconfig.app.json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### ESLint Rules

The template includes security-focused ESLint rules. Follow them!

### Best Practices

1. **Use strict TypeScript** - Enable all strict checks
2. **Follow ESLint rules** - Don't disable without good reason
3. **Write tests** - Especially for security-critical code
4. **Code review** - Have security-minded reviews
5. **Use pre-commit hooks** - Catch issues before commit

---

## Security Checklist

Use this checklist when developing features:

### Before Committing

- [ ] No hardcoded secrets or credentials
- [ ] All user input is validated
- [ ] Error messages don't leak information
- [ ] No console.log with sensitive data
- [ ] Tests pass including security tests
- [ ] ESLint passes with no warnings

### Before Deploying

- [ ] Environment variables configured
- [ ] HTTPS enabled
- [ ] Security headers verified
- [ ] Dependencies audited
- [ ] Docker image scanned
- [ ] CSP tested and working
- [ ] Monitoring configured
- [ ] Backup procedures in place

---

## Common Vulnerabilities

### XSS (Cross-Site Scripting)

**Prevention:**

- Use Vue's template syntax (automatic escaping)
- Avoid `v-html` with user content
- Implement CSP
- Validate and sanitize input

### CSRF (Cross-Site Request Forgery)

**Prevention:**

- Use SameSite cookies
- Implement CSRF tokens for state-changing operations
- Verify Origin/Referer headers

### Injection Attacks

**Prevention:**

- Validate all input with Zod schemas
- Use parameterized queries (if using a database)
- Sanitize data before rendering
- Follow principle of least privilege

### Information Disclosure

**Prevention:**

- Use custom error classes
- Don't expose stack traces
- Log securely (no sensitive data)
- Implement proper error boundaries

---

## Resources

### Official Documentation

- [Vue.js Security](https://vuejs.org/guide/best-practices/security.html)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [MDN Web Security](https://developer.mozilla.org/en-US/docs/Web/Security)

### Tools

- [Zod](https://zod.dev/) - Schema validation
- [Trivy](https://trivy.dev/) - Container scanning
- [OWASP ZAP](https://www.zaproxy.org/) - Security testing
- [Snyk](https://snyk.io/) - Dependency scanning

### Learning

- [Web Security Academy](https://portswigger.net/web-security)
- [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
- [Security Headers](https://securityheaders.com/)

---

**Remember**: Security is not a one-time task, it's an ongoing process. Stay informed, stay vigilant, and always prioritize security in your development workflow.
