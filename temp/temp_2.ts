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

/**
 * 테스트 주석_1
 */
class TestClass {

  /**
   * 테스트 주석_2
   */
  constructor() {}

  /**
   * 테스트 주석_3
   */
  public async AddMethod(a: number, b: number) {

    /* 테스트 주석_4 */
    console.log("a + b = ", a + b);
  }

  /**
   * 테스트 주석_5
   */
  public async Add2Method(a: number, b: number) {

    /**
     * 테스트 주석_6
     * 테스트 주석_7
     */
    console.log("a + b = ", a + b);
  }
}