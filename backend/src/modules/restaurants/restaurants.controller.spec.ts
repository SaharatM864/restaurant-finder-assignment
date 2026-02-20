import { Test, TestingModule } from '@nestjs/testing';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';
import { BadRequestException } from '@nestjs/common';
import { SearchRestaurantDto } from './dto/search-restaurant.dto';

describe('RestaurantsController', () => {
  let controller: RestaurantsController;

  const mockRestaurantsService = {
    searchRestaurants: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RestaurantsController],
      providers: [
        {
          provide: RestaurantsService,
          useValue: mockRestaurantsService,
        },
      ],
    }).compile();

    controller = module.get<RestaurantsController>(RestaurantsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should throw BadRequestException if keyword is undefined', async () => {
    await expect(
      controller.searchRestaurants({} as unknown as SearchRestaurantDto),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if keyword is empty or whitespace', async () => {
    await expect(controller.searchRestaurants({ keyword: '' })).rejects.toThrow(
      BadRequestException,
    );
    await expect(
      controller.searchRestaurants({ keyword: '   ' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should call service.searchRestaurants with provided keyword', async () => {
    mockRestaurantsService.searchRestaurants.mockResolvedValue({
      source: 'DATABASE',
      data: [],
    });

    const result = await controller.searchRestaurants({ keyword: 'sushi' });

    expect(mockRestaurantsService.searchRestaurants).toHaveBeenCalledWith(
      'sushi',
    );
    expect(result).toEqual({ data: { source: 'DATABASE', data: [] } });
  });

  it('should propagate errors thrown by the service', async () => {
    mockRestaurantsService.searchRestaurants.mockRejectedValue(
      new Error('Database connection failed'),
    );

    await expect(
      controller.searchRestaurants({ keyword: 'test' }),
    ).rejects.toThrow('Database connection failed');
  });
});
