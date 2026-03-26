export type Locale = 'vi' | 'en'

const translations = {
  vi: {
    login: {
      title: 'Đăng nhập',
      usernameLabel: 'Tên đăng nhập',
      passwordLabel: 'Mật khẩu',
      usernamePlaceholder: 'Nhập tại đây',
      passwordPlaceholder: 'Nhập tại đây',
      forgotPassword: 'Quên mật khẩu??',
      loginButton: 'Đăng nhập',
      loginButtonLoading: 'Đang đăng nhập...',
      registerButton: 'Đăng ký',
      terms: 'Điều khoản & điều kiện người dùng'
    },
    register: {
      title: 'Đăng ký',
      usernameLabel: 'Tên đăng nhập',
      usernamePlaceholder: 'Nhập tại đây',
      passwordLabel: 'Mật khẩu',
      passwordPlaceholder: 'Tạo mật khẩu (tối thiểu 6 ký tự)',
      confirmPasswordLabel: 'Xác nhận mật khẩu',
      confirmPasswordPlaceholder: 'Nhập lại mật khẩu',
      passwordMismatch: 'Mật khẩu không khớp',
      referralCodeLabel: 'Mã giới thiệu',
      referralCodePlaceholder: 'Nhập mã giới thiệu',
      agreeTerms: 'Tôi đồng ý với {link}',
      termsLink: 'Điều khoản dịch vụ',
      registerButton: 'Đăng ký',
      registerButtonLoading: 'Đang đăng ký...',
      loginLink: 'Đã có tài khoản? Đăng nhập ngay'
    },
    language: {
      vi: 'Tiếng Việt',
      en: 'English'
    }
  },
  en: {
    login: {
      title: 'Login',
      usernameLabel: 'Username',
      passwordLabel: 'Password',
      usernamePlaceholder: 'Enter here',
      passwordPlaceholder: 'Enter here',
      forgotPassword: 'Forgot password??',
      loginButton: 'Login',
      loginButtonLoading: 'Logging in...',
      registerButton: 'Register',
      terms: 'Terms & Conditions'
    },
    register: {
      title: 'Register',
      usernameLabel: 'Username',
      usernamePlaceholder: 'Enter here',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Create password (minimum 6 characters)',
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Re-enter password',
      passwordMismatch: 'Passwords do not match',
      referralCodeLabel: 'Referral Code',
      referralCodePlaceholder: 'Enter referral code',
      agreeTerms: 'I agree with {link}',
      termsLink: 'Terms of Service',
      registerButton: 'Register',
      registerButtonLoading: 'Registering...',
      loginLink: 'Already have an account? Login now'
    },
    language: {
      vi: 'Vietnamese',
      en: 'English'
    }
  }
}

const LOCALE_STORAGE_KEY = 'app_locale'

export const useI18n = () => {
  const isClient = typeof window !== 'undefined'
  
  const locale = useState<Locale>('locale', () => {
    if (isClient) {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale
      if (saved && (saved === 'vi' || saved === 'en')) {
        return saved
      }
      // Default to Vietnamese
      return 'vi'
    }
    return 'vi'
  })

  const t = (key: string): string => {
    const keys = key.split('.')
    let value: any = translations[locale.value]
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        return key
      }
    }
    
    return typeof value === 'string' ? value : key
  }

  const setLocale = (newLocale: Locale) => {
    locale.value = newLocale
    if (isClient) {
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale)
    }
  }

  return {
    locale: computed(() => locale.value),
    t,
    setLocale
  }
}

