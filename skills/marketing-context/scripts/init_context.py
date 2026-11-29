#!/usr/bin/env python3
"""
init_context.py

Scaffolds .claude/product-marketing-context.md from the bundled template,
filling in today's date. Does not overwrite an existing file unless --force
is passed.

Usage:
    python3 init_context.py [--output .claude/product-marketing-context.md] [--force]
"""

import argparse
import shutil
import sys
from datetime import date
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
TEMPLATE_PATH = SCRIPT_DIR.parent / "assets" / "context_template.md"


def main():
    parser = argparse.ArgumentParser(description="Scaffold the marketing context file from template.")
    parser.add_argument(
        "--output",
        default=".claude/product-marketing-context.md",
        help="Where to write the context file (default: .claude/product-marketing-context.md)",
    )
    parser.add_argument("--force", action="store_true", help="Overwrite if the file already exists")
    args = parser.parse_args()

    output_path = Path(args.output)

    if output_path.exists() and not args.force:
        print(f"Error: {output_path} already exists. Use --force to overwrite.", file=sys.stderr)
        sys.exit(1)

    if not TEMPLATE_PATH.exists():
        print(f"Error: template not found at {TEMPLATE_PATH}", file=sys.stderr)
        sys.exit(1)

    output_path.parent.mkdir(parents=True, exist_ok=True)

    content = TEMPLATE_PATH.read_text()
    content = content.replace("last_updated: YYYY-MM-DD", f"last_updated: {date.today().isoformat()}")
    output_path.write_text(content)

    print(f"Created {output_path}")
    print("Fill in the placeholders, or run the marketing-context skill's interview to populate it.")


if __name__ == "__main__":
    main()
