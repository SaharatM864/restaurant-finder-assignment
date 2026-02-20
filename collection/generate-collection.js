const fs = require('fs');
const Converter = require('openapi-to-postmanv2');

// อ่านข้อมูลจากไฟล์ OpenAPI ต้นทาง
const openapiData = fs.readFileSync('spec.yaml', { encoding: 'UTF8' });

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
      fs.writeFileSync('collection.json', collectionData);
      console.log(
        '✅ Postman collection generated successfully at collection.json',
      );
    }
  },
);
