import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RestaurantsService } from './restaurants.service';
import { ApiStandardResponse } from '../../common/decorators/api-standard-response.decorator';
import { RestaurantSearchResponseDto } from './dto/restaurant-response.dto';
import { SearchRestaurantDto } from './dto/search-restaurant.dto';

@ApiTags('Restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  @ApiOperation({ summary: 'Search restaurants by keyword' })
  @ApiStandardResponse(RestaurantSearchResponseDto)
  async searchRestaurants(@Query() query: SearchRestaurantDto) {
    if (!query.keyword || query.keyword.trim() === '') {
      throw new BadRequestException('Keyword query parameter is required');
    }

    const result = await this.restaurantsService.searchRestaurants(
      query.keyword,
    );
    return { data: result };
  }
}
