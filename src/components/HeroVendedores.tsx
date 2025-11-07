import Image from "next/image";

export default function HeroVendedores() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 bg-white relative">
      {/* Mobile: Imagen de fondo */}
      <div className="block md:hidden absolute inset-0 -z-10">
        <img
          src="https://s3-us-west-2.amazonaws.com/bfxpublicos/salesupblog/10000291059.png"
          alt="Vendedores"
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />
        {/* Gradiente para mejorar legibilidad del texto */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent" />
      </div>

      {/* Columna 1: Texto y botón */}
      <div className="p-10 md:p-20 flex flex-col items-center justify-center text-center z-10">
        <h2 className="text-lg md:text-2xl mb-6 text-gray-800">
          Regístrate en nuestro programa de vendedores
        </h2>
        <button className="bg-[#131921] text-white px-6 py-3 rounded-md hover:bg-blue-700 transition">
          ¡Únete ahora!
        </button>
      </div>

      {/* Columna 2: Imagen solo visible en desktop */}
      <div className="relative h-full w-full hidden md:block">
        <img
          src="https://s3-us-west-2.amazonaws.com/bfxpublicos/salesupblog/10000291059.png"
          alt="Vendedores"
          className="w-full h-full object-cover"
          loading="eager"
        />
        {/* Gradiente blanco en desktop */}
        <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
      </div>
    </div>
  );
}
