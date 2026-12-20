#!/usr/bin/env python3
"""Stop older callers before they write to the historical image branch."""

import sys

if __name__ == "__main__":
    sys.exit(
        "The pr-assets uploader is retired. Follow open-pr/references/pr-images.md "
        "for native GitHub attachments and pull request artifacts."
    )
