import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  IsUrl,
} from 'class-validator';

export class RestaurantResponseDto {
  /**
   * ไอดีของร้านอาหาร
   * @example 1
   */
  @IsNumber()
  id: number;

  /**
   * ชื่อร้านอาหาร
   * @example "อร่อยดีโภชนา"
   */
  @IsString()
  name: string;

  /**
   * ที่อยู่ร้านอาหาร
   * @example "123 ถนนสุขุมวิท กรุงเทพมหานคร"
   */
  @IsString()
  address: string;

  /**
   * รายละเอียดร้านอาหาร
   * @example "ร้านอาหารไทยต้นตำรับรสชาติจัดจ้าน"
   */
  @IsString()
  @IsOptional()
  description: string | null;

  /**
   * รูปภาพร้านอาหาร
   * @example "https://example.com/image.jpg"
   */
  @IsUrl()
  @IsOptional()
  imageUrl: string | null;

  /**
   * แหล่งที่มาของข้อมูล (DATABASE หรือ CACHE)
   * @example "DATABASE"
   */
  @IsString()
  source: string;
}

export class RestaurantSearchResponseDto {
  /**
   * แหล่งที่มาของข้อมูล (DATABASE หรือ CACHE)
   * @example "DATABASE"
   */
  @IsString()
  source: string;

  /**
   * รายการร้านอาหารที่ค้นพบ
   */
  @IsArray()
  data: RestaurantResponseDto[];
}
