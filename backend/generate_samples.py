import os
from PIL import Image

def generate_pdf():
    # Write a valid PDF stream structure containing test tags: /JavaScript, /OpenAction, /URI
    pdf_content = b"""%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R /OpenAction << /Type /Action /S /JavaScript /JS (console.show(); console.println("ForensiScan Test");) >> >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 120 >>
stream
BT
/F1 12 Tf
70 700 Td
(ForensiScan Forensic Target - Test PDF Document) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Action /S /URI /URI (https://malicious-phishing-test-domain.com/login) >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000140 00000 n 
0000000198 00000 n 
0000000287 00000 n 
0000000456 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
548
%%EOF"""
    with open("../sample_document.pdf", "wb") as f:
        f.write(pdf_content)
    print("Generated sample_document.pdf")

def generate_image():
    # Save a simple Pillow PNG image
    img = Image.new("RGB", (400, 300), color=(15, 23, 42))
    img.save("../sample_image.png")
    print("Generated sample_image.png")

def generate_video():
    # Write a binary file with MP4 ftyp and moov tags to pass validation
    video_content = b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom\x00\x00\x00\x08free" + b"A"*1000 + b"moov" + b"B"*500 + b"avc1" + b"C"*200
    with open("../sample_video.mp4", "wb") as f:
        f.write(video_content)
    print("Generated sample_video.mp4")

if __name__ == "__main__":
    generate_pdf()
    generate_image()
    generate_video()
    print("All sample target files successfully generated.")
