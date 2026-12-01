"use client";

import { Category } from "@/src/schemas";
import { useUserStore } from "@/store/useUserStore";
import CategoryList from "../categories/CategoryList";
import CategoryTabs from "../categories/CategoryTabs";
import InputNameProfile from "../profile/InputNameProfile";
import LogoProfileUpload from "../profile/LogoProfileUpload";
import ImageProfileUpload from "../profile/ImageProfileUpload";
import SettingMenu from "./SettingMenu";
import ContainerPhone from "../ui/ContainerPhone";

export default function ProductContainer({
  categories
}: { categories: Category[]
}) {
  const user = useUserStore((state) => state.user);

  const business = user?.business;

  return (
    <div className="flex-1">
      <div className="w-full mx-auto grid   md:h-screen md:overflow-y-auto grid-cols-1 lg:grid-cols-3 ">
        {/* SECCIÓN SCROLLEABLE */}
        <div className="lg:col-span-2 pb-16 md:min-h-screen md:overflow-y-auto bg-surface-base-secundary relative">
          {/* Encabezado del Banner */}
          <div className="relative">
            <SettingMenu />
            <div className="h-44 md:h-52 w-full relative overflow-hidden">
              <div className="absolute w-full h-full bg-slate-900">
                <ImageProfileUpload image={business?.image} />
              </div>
            </div>
          </div>

          {/* Detalles del Perfil (Debajo del Banner) */}
          <div className="bg-white px-8 pb-4 pt-2 border-b border-gray-200/60 flex flex-row gap-5 items-center relative z-10">
            <div className="-mt-14 md:-mt-16 relative z-20">
              <LogoProfileUpload image={business?.logo} />
            </div>
            <div className="flex-1 min-w-0 pt-1">
              <InputNameProfile name={business?.name} />
            </div>
          </div>

          {/* Contenedor de categorias y productos */}
          <div className="relative space-y-3 p-3 ">
            <CategoryTabs  categories={categories} />
            <CategoryList categories={categories} />
          </div>
        </div>

        {/* SECCIÓN FIJA SIN SCROLL */}
       <ContainerPhone/>
      </div>
    </div>
  );
}
