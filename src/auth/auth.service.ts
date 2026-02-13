import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto, LoginAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { InjectModel } from '@nestjs/sequelize';
import { Auth } from './entities/auth.entity';
import * as bcrypt from 'bcrypt'
import * as nodemailer from 'nodemailer'
import { JwtService } from '@nestjs/jwt';


@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Auth) private authModule: typeof Auth,
    private jwtService: JwtService
  ) {}

 private transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "njumahonov@gmail.com",
    pass: process.env.APP_KEY
  }
 })

 async register(createAuthDto: CreateAuthDto): Promise<Auth> {
  const {username, email, password} = createAuthDto as any
  const foundeduser = await this.authModule.findOne({where: {email}})

  if(foundeduser) throw new BadRequestException("email already exist")

    const hashpas = await bcrypt.hash(password, 10)

    const code = Array.from({length:6}, ()=>Math.floor(Math.random() * 10)).join("")

    await this.transporter.sendMail({
      from: "njumahonov@gmail.com",
      to: email,
      subject: "otp",
      text: "simple",
      html: `<b>${code}</b>`
    })

    return await this.authModule.create({username, email, password: hashpas})
  }

   async login(loginAuthDto: LoginAuthDto): Promise<{message: string} | {token: string}> {
  const { email, password} = loginAuthDto as any
  const foundeduser = await this.authModule.findOne({where: {email}})

  if(!foundeduser) throw new UnauthorizedException("email not found")

    const comp = await bcrypt.compare(password, foundeduser.dataValues.password)
    if(comp) {
      return {token: await this.jwtService.signAsync({email: foundeduser.email})}
    } else {
      return {message: "Wrong password"}
    }

  }

  async findAll(): Promise<Auth[]> {
    return await this.authModule.findAll()
  }

  findOne(id: number) {
    return `This action returns a #${id} auth`;
  }

  update(id: number, updateAuthDto: UpdateAuthDto) {
    return `This action updates a #${id} auth`;
  }

  async remove(id: number): Promise<boolean> {
    await this.authModule.destroy({where: {id: +id}})
    return true
  }
}
