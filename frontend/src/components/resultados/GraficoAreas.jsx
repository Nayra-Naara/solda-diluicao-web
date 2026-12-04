import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  ResponsiveContainer
} from "recharts";

import "./GraficoAreas.css";

const METODOS = {
  manual: "Manual",
  semiautomatico: "Semiautomático",
  automatico: "Automático"
};

function formatarArea(valor) {
  return valor.toLocaleString("pt-BR", {
    maximumFractionDigits: 2
  });
}

function GraficoAreas({ resultados = [] }) {
  const dados = Object.keys(METODOS)
    .map((metodo) => {
      const resultado = resultados.find(
        (item) => item.metodo === metodo
      );

      if (!resultado) {
        return null;
      }

      return {
        metodo: METODOS[metodo],
        area_cima: resultado.area_cima,
        area_baixo: resultado.area_baixo,
        area_total:
          resultado.area_cima + resultado.area_baixo
      };
    })
    .filter((item) => item !== null);

  if (dados.length < 2) {
    return null;
  }

  return (
    <section className="grafico-areas">

      <h2>Comparação das áreas</h2>

      <div className="grafico-areas-conteudo">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={dados}
            layout="vertical"
            margin={{
              top: 10,
              right: 15,
              bottom: 5,
              left: 0
            }}
            barCategoryGap="20%"
          >

            <CartesianGrid
              strokeDasharray="3 4"
              horizontal={false}
              stroke="var(--resultados-borda)"
              strokeOpacity={0.7}
            />

            <XAxis
              type="number"
              domain={[0, "auto"]}
              tickFormatter={formatarArea}
              tick={{
                fill: "var(--resultados-secundario)",
                fontSize: 11
              }}
              tickLine={false}
              axisLine={{
                stroke: "var(--resultados-borda)"
              }}
              tickCount={4}
              tickMargin={8}
            />

            <YAxis
              type="category"
              dataKey="metodo"
              tick={{
                fill: "var(--resultados-texto)",
                fontSize: 12
              }}
              tickLine={false}
              axisLine={false}
              width={108}
            />

            <Tooltip
              formatter={(valor, nome) => [
                `${formatarArea(valor)} px²`,
                nome
              ]}
              cursor={{
                fill: "var(--resultados-superficie)",
                opacity: 0.5
              }}
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid var(--resultados-borda)",
                borderRadius: "8px",
                fontSize: "13px"
              }}
              labelStyle={{
                color: "var(--resultados-texto)",
                fontWeight: 600
              }}
              itemStyle={{
                color: "var(--resultados-texto)"
              }}
            />

            <Bar
              dataKey="area_cima"
              name="Área de reforço"
              stackId="areas"
              fill="var(--resultados-coral)"
              radius={[4, 0, 0, 4]}
              maxBarSize={40}
              isAnimationActive={false}
            >

              <LabelList
                dataKey="area_cima"
                position="inside"
                formatter={(valor) =>
                  valor > 0 ? formatarArea(valor) : ""
                }
                fill="#42302e"
                fontSize={12}
                fontWeight={500}
              />

            </Bar>

            <Bar
              dataKey="area_baixo"
              name="Área fundida do metal de base"
              stackId="areas"
              fill="var(--resultados-bege)"
              radius={[0, 4, 4, 0]}
              maxBarSize={40}
              isAnimationActive={false}
            >

              <LabelList
                dataKey="area_baixo"
                position="inside"
                formatter={(valor) =>
                  valor > 0 ? formatarArea(valor) : ""
                }
                fill="#42302e"
                fontSize={12}
                fontWeight={500}
              />

            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>

      <span className="grafico-areas-unidade">
        Área medida (px²)
      </span>

      <div className="grafico-areas-legenda">

        <div className="grafico-areas-legenda-item">
          <span className="grafico-areas-cor reforco" />
          <span>Área de reforço</span>
        </div>

        <div className="grafico-areas-legenda-item">
          <span className="grafico-areas-cor fundida" />
          <span>Área fundida do metal de base</span>
        </div>

      </div>

    </section>
  );
}

export default GraficoAreas;