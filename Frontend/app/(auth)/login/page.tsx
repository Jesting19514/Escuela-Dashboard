import LoginForm from "./LoginForm";
import ImageSlider from "./ImageSlider";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      {/* Lado izquierdo: formulario */}
      <div className="w-1/2 flex items-center justify-center bg-gray-50 p-12">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>

      {/* Lado derecho: slider de imágenes */}
      <div className="w-1/2 hidden lg:block relative overflow-hidden">
        <ImageSlider />
      </div>
    </div>
  );
}