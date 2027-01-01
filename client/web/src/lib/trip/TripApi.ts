import { getCurrentUser as getCurrentUserFunc } from "./apiCalls/auth/getCurrentUser";
import { LoginBody, login as loginFunc } from "./apiCalls/auth/login";
import { logout as logoutFunc } from "./apiCalls/auth/logout";
import { signup as signupFunc, SignUpBody } from "./apiCalls/auth/signup";

export default class TripApi{
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  signup({payload}: {payload: SignUpBody}){
    return signupFunc(this.baseUrl, payload)
  }

  login({payload}: {payload: LoginBody}){
    return loginFunc(this.baseUrl, payload)
  }
  getCurrentUser(){
    return getCurrentUserFunc(this.baseUrl)
  }

  logout(){
    return logoutFunc(this.baseUrl)
  }

}