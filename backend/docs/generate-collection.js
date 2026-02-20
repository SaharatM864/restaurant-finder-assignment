const fs = require('fs');
const path = require('path');
const Converter = require('openapi-to-postmanv2');

// อ่านข้อมูลจากไฟล์ OpenAPI ต้นทาง (ใช้ path.join เพื่อความแม่นยำของตำแหน่งไฟล์)
const specPath = path.join(__dirname, 'spec.yaml');
const collectionOutputPath = path.join(__dirname, 'collection.json');

const openapiData = fs.readFileSync(specPath, { encoding: 'UTF8' });

// รันคำสั่งแปลงไฟล์
Converter.convert(
  { type: 'string', data: openapiData },
  { folderStrategy: 'Tags' },
  (err, conversionResult) => {
    if (!conversionResult.result) {
      console.error('Could not convert', conversionResult.reason);
    } else {
      // หากสำเร็จ บันทึกเป็นไฟล์ collection.json
      const collectionData = JSON.stringify(
        conversionResult.output[0].data,
        null,
        2,
      );
      fs.writeFileSync(collectionOutputPath, collectionData);
      console.log(
        `✅ Postman collection generated successfully at: ${collectionOutputPath}`,
      );
    }
  },
);
