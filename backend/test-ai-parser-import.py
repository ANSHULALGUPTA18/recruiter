import sys
import os
import json

# Add the ai-matching-service directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'ai-matching-service'))

try:
    from ai_resume_parser import AIResumeParser, process_outlook_resume_attachment
    
    print("✅ AI Resume Parser module loaded successfully!")
    print("\nTesting with a sample file path...")
    
    # Test if the function exists
    print(f"\n📋 Available functions:")
    print(f"   - process_outlook_resume_attachment: {callable(process_outlook_resume_attachment)}")
    
    # Try processing a test file (will fail but shows us the error)
    result = process_outlook_resume_attachment("test.pdf", "test.pdf")
    print(f"\n📄 Result: {json.dumps(result, indent=2)}")
    
except ImportError as e:
    print(f"❌ Import Error: {e}")
    print(f"\nPython Path: {sys.path}")
except Exception as e:
    print(f"❌ Error: {e}")
    print(f"\nError Type: {type(e).__name__}")
