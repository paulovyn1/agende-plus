import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, X } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      toast({
        title: "Erro ao fazer login",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Login realizado com sucesso!",
        description: "Bem-vindo de volta.",
      });
      navigate('/');
    }

    setIsLoading(false);
  };

  return (
    <div 
      className="min-h-screen flex flex-col lg:flex-row lg:items-center lg:justify-between p-4 sm:p-6 lg:p-[60px_100px] safe-area-inset"
      style={{
        background: 'linear-gradient(135deg, #EDEBFE 0%, #F8E8FF 50%, #E3EAFE 100%)',
      }}
    >
      {/* Left Section - Welcome */}
      <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start mb-8 lg:mb-0">
        <h1 
          className="text-responsive-2xl lg:text-[48px] leading-tight mb-6 lg:mb-10 text-center lg:text-left"
          style={{
            fontFamily: 'Poppins, sans-serif',
            fontWeight: '700',
            color: '#3E3A57',
          }}
        >
          Olá, seja bem-vinda
        </h1>
        
        {/* Character 3D Image */}
        <div className="mt-2 lg:mt-5 flex justify-center lg:justify-start">
          <img 
            src="https://cdn.builder.io/api/v1/image/assets/personagem-3d-login.png"
            alt="Personagem 3D"
            className="max-w-[250px] sm:max-w-[300px] lg:max-w-[400px] mt-2 lg:mt-5"
            onError={(e) => {
              // Fallback para quando a imagem não carregar
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const fallback = document.createElement('div');
              fallback.className = 'w-60 sm:w-72 lg:w-80 h-72 sm:h-80 lg:h-96 bg-gradient-to-b from-purple-300 to-purple-500 rounded-t-full opacity-30 flex items-center justify-center text-white font-semibold text-responsive-sm';
              fallback.textContent = 'Personagem 3D';
              target.parentNode?.appendChild(fallback);
            }}
          />
        </div>
      </div>

      {/* Right Section - Login Card */}
      <div className="w-full lg:w-[45%] flex items-center justify-center">
        <div 
          className="w-full max-w-[420px] mx-4 sm:mx-0"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '32px 24px',
            boxShadow: '0px 4px 20px rgba(0,0,0,0.05)'
          }}
        >
          {/* Logo/Title */}
          <div className="text-center mb-6 sm:mb-8">
            <h2 
              className="text-responsive-lg"
              style={{
                fontFamily: 'Poppins, sans-serif',
                fontWeight: '400',
                color: '#3E3A57',
              }}
            >
              agende +
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div className="relative">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Insira seu email"
                className="pr-10 touch-target"
                style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: '10px',
                  padding: '14px 18px',
                  marginBottom: '15px',
                  fontSize: '14px',
                  border: 'none',
                  height: '50px'
                }}
                required
              />
              {email && (
                <button
                  type="button"
                  onClick={() => setEmail('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 touch-target"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Password Input */}
            <div className="relative mb-2">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Insira sua senha"
                className="pr-10 touch-target"
                style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: '10px',
                  padding: '14px 18px',
                  marginBottom: '8px',
                  fontSize: '14px',
                  border: 'none',
                  height: '50px'
                }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 touch-target"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="text-right mb-4 sm:mb-6">
              <Link 
                to="/recuperar-senha" 
                className="text-responsive-xs text-gray-400 hover:text-gray-700 touch-target"
                style={{
                  cursor: 'pointer'
                }}
              >
                Esqueceu sua senha?
              </Link>
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full mb-4 sm:mb-6 touch-target"
              style={{
                backgroundColor: '#3A5BFF',
                color: '#FFFFFF',
                fontWeight: '600',
                borderRadius: '10px',
                padding: '14px 0',
                boxShadow: '0px 3px 10px rgba(58,91,255,0.3)',
                height: '50px',
                border: 'none'
              }}
            >
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          {/* Social Login Divider */}
          <div className="text-center mb-4">
            <span className="text-responsive-xs text-gray-400">
              Ou continue com
            </span>
          </div>

          {/* Social Login Buttons */}
          <div className="flex justify-between gap-2 sm:gap-3 mb-6 sm:mb-8">
            {/* Google Button */}
            <Button
              type="button"
              variant="outline"
              onClick={() => toast({ title: "Em breve", description: "Login social em desenvolvimento" })}
              className="touch-target"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                width: '90px',
                height: '45px'
              }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            </Button>

            {/* Apple Button */}
            <Button
              type="button"
              variant="outline"
              onClick={() => toast({ title: "Em breve", description: "Login social em desenvolvimento" })}
              className="touch-target"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                width: '90px',
                height: '45px'
              }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
            </Button>

            {/* Facebook Button */}
            <Button
              type="button"
              onClick={() => toast({ title: "Em breve", description: "Login social em desenvolvimento" })}
              className="touch-target"
              style={{
                backgroundColor: '#1877F2',
                borderRadius: '10px',
                width: '90px',
                height: '45px',
                color: '#FFFFFF',
                border: 'none'
              }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </Button>
          </div>

          {/* Sign Up Link */}
          <div className="text-center">
            <span className="text-responsive-xs text-gray-600">
              Não possui uma conta?{' '}
            </span>
            <Link 
              to="/cadastro"
              className="text-responsive-xs text-blue-600 hover:underline touch-target"
              style={{
                cursor: 'pointer'
              }}
            >
              Registre aqui
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
