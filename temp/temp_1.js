/* NestJS */
import { Injectable, Inject } from "@nestjs/common";

/* Prisma */
import { Users } from "@prisma/client";

/* Service */
import { BaseService } from "#common/base/service/base-service.service";

/* Repository */
import { UsersRepository } from "../users.repository";

/* Response */
import { UsersResponse } from "../users.response";

/* Dto */
import { CreateUsersDto } from "../dtos/create-users.dto";

/* Exception */
import { ExceptionFactory } from "#common/exceptions/exception.factory";

/* Constant */
import { RESPONSE_CODE_PREFIX_USERS } from "../users.constants";