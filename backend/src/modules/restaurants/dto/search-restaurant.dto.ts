import { IsString, IsNotEmpty } from 'class-validator';

export class SearchRestaurantDto {
  /**
   * คำค้นหาชื่อ หรือที่อยู่ร้านอาหาร
   * @example "อร่อย"
   */
  @IsString()
  @IsNotEmpty()
  keyword: string;
}
