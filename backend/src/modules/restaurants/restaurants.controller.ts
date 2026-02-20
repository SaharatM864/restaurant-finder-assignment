import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  async searchRestaurants(@Query('keyword') keyword?: string) {
    if (!keyword || keyword.trim() === '') {
      throw new BadRequestException('Keyword query parameter is required');
    }

    return this.restaurantsService.searchRestaurants(keyword);
  }
}
