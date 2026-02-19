import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MoveRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function Hero() {
  const [titleNumber, setTitleNumber] = useState(0);
  const titles = useMemo(
    () => ["professional", "optimized", "impactful", "ATS-friendly", "customizable"],
    []
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (titleNumber === titles.length - 1) {
        setTitleNumber(0);
      } else {
        setTitleNumber(titleNumber + 1);
      }
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [titleNumber, titles]);

  return (
    <>
      <div className="container mx-auto">
        <div className="flex gap-8 py-10 lg:py-20 items-center justify-center flex-col">
          <div>
            <Button variant="secondary" size="sm" className="gap-4">
              Create a well resume with TomatoAI <MoveRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex gap-4 flex-col">
            <h1 className="text-5xl md:text-7xl max-w-2xl tracking-tighter text-center font-regular">
              <span className="text-spektr-cyan-50">This is something</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                &nbsp;
                {titles.map((title, index) => (
                  <motion.span
                    key={index}
                    className="absolute font-semibold"
                    initial={{ opacity: 0, y: "-100" }}
                    transition={{ type: "spring", stiffness: 50 }}
                    animate={
                      titleNumber === index
                        ? {
                          y: 0,
                          opacity: 1,
                        }
                        : {
                          y: titleNumber > index ? -150 : 150,
                          opacity: 0,
                        }
                    }
                  >
                    {title}
                  </motion.span>
                ))}
              </span>
            </h1>

            <p className="text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground max-w-2xl text-center">
              Build a resume that clearly shows your value. It help you highlight the skills and work that matter, so you look confident and ready for real opportunities. Created with TomatoTool AI.
            </p>
          </div>
          <Link href="/builder" className="mt-4">
            <Button size="lg" className="gap-2 text-lg px-8 py-6 hover:scale-105 transition-transform">
              Create Resume Now <MoveRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
      <a
        href="https://github.com/Amankumar-007"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 bg-background p-3 rounded-full shadow-lg hover:bg-accent transition-colors duration-200 z-50"
        aria-label="View on GitHub"
      >
        <Github className="w-6 h-6" />
      </a>
    </>
  );
}

export { Hero };
