# Contributing to SheetCompare

Thank you for your interest in contributing to SheetCompare.

## Development Workflow

1. **Branch from `develop`**:
   - For new features: `git checkout -b feat/your-feature-name develop`
   - For bug fixes: `git checkout -b fix/your-bug-fix develop`
2. **Keep changes focused**: Keep PRs small and focused on a single responsibility.
3. **Do not include sensitive data**: Never commit proprietary or sensitive test datasets.
4. **Local-first guarantee**: Ensure all file processing remains 100% in-browser with zero external network requests.

## Quality Standards & Validation

Before submitting a Pull Request, verify that all local checks pass:

```bash
# Run the complete test suite
npm test -- --run

# Run TypeScript compilation and production build
npm run build

# Verify clean git diff (no whitespace/conflict artifacts)
git diff --check
```

## Submitting Pull Requests

- Open all Pull Requests against the **`develop`** integration branch.
- Complete the Pull Request template checklist.
