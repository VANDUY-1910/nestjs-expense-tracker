import { Injectable } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  async register(_dto: RegisterDto) {
    // TODO: Implement registration logic
    return { message: 'Register endpoint skeleton' };
  }

  async login(_dto: LoginDto) {
    // TODO: Implement login logic
    return { message: 'Login endpoint skeleton' };
  }
}
