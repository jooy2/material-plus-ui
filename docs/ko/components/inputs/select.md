---
title: MPSelect
order: 2
---

# MPSelect

<p class="mp-lede">목록에서 값 하나나 여러 개를 고릅니다. 트리거는 `MPTextField`의 껍데기에 chevron을 단 것입니다 — 같은 홈이 파인 외곽선, 홈에 놓인 같은 라벨, 같은 보조 텍스트. 그래서 폼 안의 드롭다운이 주변 필드들과 같은 물건이 됩니다.</p>

<Demo src="select/hero" :minHeight="72" />

::: fw react

```tsx
import { MPSelect } from 'material-plus-ui';

const [city, setCity] = useState(null);

<MPSelect
  label="도시"
  items={[
    { value: 'kr-11', label: '서울' },
    { value: 'jp-13', label: '도쿄' }
  ]}
  value={city}
  onValueChange={setCity}
/>;
```

:::

::: fw flutter

```dart
import 'package:material_plus_ui/material_plus_ui.dart';

MPSelectValue? city;

MPSelect(
  label: const Text('도시'),
  items: const <MPSelectOption>[
    MPSelectOption(value: 'kr-11', label: Text('서울')),
    MPSelectOption(value: 'jp-13', label: Text('도쿄')),
  ],
  value: city,
  onChanged: (MPSelectValue? next) => setState(() => city = next),
);
```

:::

## Props

<PropsTable name="MPSelect" />

::: fw flutter

`value`를 주면 controlled 셀렉트가 됩니다. `null`도 값이고, 아무것도 고르지 않았다는 뜻입니다. `value`를 빼면 셀렉트가 선택을 직접 들고 있고 `initialValue`에서 시작합니다. `MPSelect.multiple`은 같은 매개변수를 리스트로 받고, 거기서는 `value: null`이 직접 들고 있다는 뜻입니다. React 패키지에서 넘어오지 않는 것은 [React 빌드와 다른 점](#react-빌드와-다른-점)에 있습니다.

:::

## 옵션이 데이터인 이유

::: fw react

조합해서 쓰는 `<MPSelect.Option>`은 없고, 그건 편법이 아닙니다.

목록은 팝업이 마운트되기도 전에 **트리거**에서 필요합니다. 그렇지 않으면 닫힌 셀렉트는 원본 값밖에 보여 줄 수 없고, "서울"이라고 말해야 할 필드가 `kr-11`이라고 말하며 앉아 있게 됩니다. children으로는 이걸 할 수 없습니다. 팝업이 열리기 전까지 존재하지 않으니까요.

:::

::: fw flutter

조합해서 쓰는 옵션 위젯은 없고, 그건 편법이 아닙니다.

목록은 팝업이 빌드되기도 전에 **트리거**에서 필요합니다. 그렇지 않으면 닫힌 셀렉트는 원본 값밖에 보여 줄 수 없고, "서울"이라고 말해야 할 필드가 `kr-11`이라고 말하며 앉아 있게 됩니다. 자식 위젯으로는 이걸 할 수 없습니다. 팝업이 열리기 전까지 행이 빌드되지 않으니까요.

:::

게다가 호출하는 쪽은 이미 배열을 갖고 있는 경우가 대부분입니다. 옵션은 손으로 쓰이는 것보다 API나 상수에서 오는 일이 훨씬 많습니다.

## 값이 될 수 있는 것

::: fw react

`string` 또는 `number`입니다. 임의의 객체는 의도적으로 받지 않습니다.

:::

::: fw flutter

`String` 또는 `num`입니다. 임의의 객체는 의도적으로 받지 않습니다. Dart에는 유니언 타입이 없어서 `MPSelectValue`는 `Object`의 별칭이고, 값은 `==`로 비교합니다.

:::

셀렉트는 폼 컨트롤이고 그 값은 폼이 제출하는 것입니다. 거기서 벗어나는 모든 장치 — 객체 값, 커스텀 동등성 비교, 트리거용 문자열 변환기 — 는 유연성을 사면서 흔한 경우를 더 쓰기 어렵게 만듭니다. 여기에는 식별자를 두고, 객체는 반대편에서 찾으세요.

**고르지 않음은 `null`입니다.** `0`도, `''`도, `-1`도 아닙니다. `items`에 짝이 없는 값은 보여 줄 라벨이 없으므로 트리거가 값 자체를 그립니다 — "아직 안 고름"을 `0`으로 들고 있는 폼은 독자가 채워야 할 그 필드에 `0`이라고 적어 놓게 됩니다.

값이 실재하고 그 행이 아직 도착하지 않은 경우에는 이쪽이 옳은 답입니다. 들고 있고 제출까지 할 값에 대해 아무 말도 하지 않는 필드가 더 나쁩니다. 다만 센티널에 대해서는 옳은 답이 아니며, MUI의 `Select`는 같은 상황에서 빈 칸을 그리므로 옮겨 오는 길에 걸려들기 쉽습니다.

**여러 값은 같은 값들의 리스트**이고, 고른 순서를 따릅니다. 아무것도 고르지 않으면 빈 리스트입니다. `items`에 짝이 없는 값은 리스트에 남지만 트리거에는 그리지 않습니다. 라벨이 늘어선 줄 한가운데 끼어 있는 원본 식별자는 아직 불러오는 중인 값이 아니라 실수처럼 읽히기 때문입니다.

::: fw react

`multiple`에서는 `value`나 `defaultValue`의 `null`을 `[]`로 읽습니다. "아직 없음"을 `null`로 들고 있는 호출부가 먼저 바꿔 넣을 필요가 없습니다.

:::

## 예시

### multiple

셀렉트는 값 하나 대신 여러 값을 가질 수 있습니다. 그러면 행을 누를 때 값이 바뀌는 대신 그 행이 켜지거나 꺼지고, 키보드의 Enter와 Space도 같게 동작하며, 목록은 사용자가 닫을 때까지 열려 있습니다. 새 값은 매번 집합 전체이고 고른 순서를 따릅니다. 더한 값은 끝에 붙고, 뺀 값은 나머지 순서를 그대로 둡니다.

::: fw react

`multiple`로 켜고, 타입도 그에 따라갑니다. `multiple`이 있으면 `value`, `defaultValue`, `onValueChange`의 타입이 배열이고, 없으면 값 하나입니다. 그래서 한쪽 자리에 다른 쪽을 넘기면 컴파일되지 않습니다.

:::

::: fw flutter

여러 값은 따로 있는 생성자 `MPSelect.multiple`로 만듭니다. Dart의 매개변수는 다른 매개변수에 따라 타입을 바꿀 수 없기 때문입니다. 거기서 `value`와 `initialValue`는 `List<MPSelectValue>`이고, `onChanged`도 그 리스트로 호출됩니다.

:::

<Demo src="select/multiple" :minHeight="120">

::: fw react

<<< @/.vitepress/demos/select/multiple.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/multiple.dart

:::

</Demo>

트리거는 고른 라벨을 고른 순서대로 `, `로 이어 보여 주고, 집합이 비면 플레이스홀더를 보여 줍니다. 아이콘이 들어간 라벨처럼 글자만이 아닌 라벨은 그 줄 안에 그대로 그립니다.

`fullWidth`가 아닌 셀렉트는 [size](#size)에서 설명하듯 무엇을 고르든 한 너비를 유지하고, 다중 셀렉트에서는 이어 붙인 라벨이 그 너비에 들어가지 않습니다. 필드보다 길어지면 말줄임표로 끝납니다. 그렇지 않으면 고를 때마다 열린 목록 아래에서 필드가 넓어지고, 목록은 그 필드에 붙어 있으니 함께 움직입니다.

### indicator

고른 행을 표시하는 방식입니다. 단일 셀렉트의 기본값인 `check`는 [팝업](#팝업)에서 설명하는 체크와 채움입니다. `checkbox`와 `radio`는 대신 모든 행에 컨트롤을 그리고, 행을 고르기 전까지 컨트롤은 비어 있습니다. 그래서 아무것도 누르기 전에 이 목록이 답을 하나 받는지 여러 개 받는지 알 수 있습니다.

<Demo src="select/indicator" :minHeight="140">

::: fw react

<<< @/.vitepress/demos/select/indicator.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/indicator.dart

:::

</Demo>

컨트롤은 한쪽 형태에만 속합니다. `checkbox`는 다중 셀렉트에 속하고 거기서 기본값이며, `radio`는 단일 셀렉트에 속합니다.

::: fw react

반대 조합은 타입이 막습니다. 타입이 없는 코드에서 그래도 넘어오면, 셀렉트는 자기 형태에 맞는 컨트롤을 그립니다.

:::

::: fw flutter

반대 조합은 디버그 빌드에서 assert에 걸리고, 릴리스 빌드에서는 형태에 맞는 컨트롤을 그립니다.

:::

컨트롤은 [MPCheckbox](./checkbox)와 [MPRadioGroup](./radio-group)이 그리는 방식 그대로입니다. 색이 같고, 행을 흐리게 하는 대신 같은 비활성 토큰을 쓰고, 움직임도 같습니다. 상자나 고리는 늘 그 자리에 있고 안쪽 표시만 움직입니다. 행은 평소 색을 유지합니다. 컨트롤이 이미 고른 행이라고 말하고 있는데 채움까지 더하면 같은 말을 두 번 하게 됩니다.

### closeOnSelect

행을 고르면 목록을 닫을지 정합니다. 기본값은 형태를 따릅니다. 단일 셀렉트는 답을 받았으니 닫히고, 다중 셀렉트는 다음 값을 위해 열려 있습니다.

단일 셀렉트에서 끄면 값은 바로 바뀌고 목록은 그 자리에 남습니다. 몇 가지를 바꿔 보고 나서 정하고 싶은 선택에 어울립니다. 다중 셀렉트에서 켜면 하나를 켜거나 끌 때마다 목록이 닫힙니다.

<Demo src="select/close-on-select" :minHeight="160">

::: fw react

<<< @/.vitepress/demos/select/close-on-select.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/close_on_select.dart

:::

</Demo>

Escape, 바깥 누르기, Tab, 트리거 누르기는 언제나 목록을 닫습니다. 목록을 연 채로 두는 선택은 열리거나 닫힌 것이 없으므로 `onOpenChange`를 부르지 않습니다.

### errorMessage

별도의 `error` boolean은 없습니다. 메시지가 곧 오류 상태를 만들므로, 왜 잘못되었는지 설명 없이 잘못되어 보이기만 하는 컨트롤은 만들 수 없습니다.

<Demo src="select/states" :minHeight="300">

::: fw react

<<< @/.vitepress/demos/select/states.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/states.dart

:::

</Demo>

`description`은 같은 자리이고, `errorMessage`는 그 아래 쌓이는 것이 아니라 그것을 대체합니다. 머터리얼은 보조 텍스트에 한 줄을 줍니다. 자리를 만들려고 설명을 아래로 밀면, 읽는 사람은 방금 적용되지 않게 된 문장을 읽고 있게 됩니다.

### 비활성 옵션

옵션은 선택 불가능하면서도 목록에 남을 수 있습니다.

::: fw react

```tsx
items={[
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team', disabled: true }
]}
```

:::

::: fw flutter

```dart
items: const <MPSelectOption>[
  MPSelectOption(value: 'free', label: Text('Free')),
  MPSelectOption(value: 'team', label: Text('Team'), disabled: true),
],
```

:::

지우지 않고 남기는 것은 의도입니다. "있지만 당신에게는 아님"과 "없음"은 다른 말이고, 동료가 말한 요금제가 왜 안 보이는지 설명해 주는 쪽은 하나뿐입니다.

### floatingLabel

고른 값이 없고 팝업도 닫혀 있는 동안 라벨은 플레이스홀더가 있을 자리, 즉 트리거 자신의 줄 위에 내려와 있다가 포커스나 첫 선택에서 노치로 올라갑니다. `placeholder`는 그때까지 보류됩니다 — 한 상자 안의 회색 문자열 두 개는 힌트가 아닙니다. 규칙 전체는 [MPTextField](./text-field#floatinglabel)에 있습니다.

::: fw react

팝업이 열려 있는 것도 포커스로 칩니다. Base UI가 포커스를 목록 안으로 옮기기 때문에, 트리거만 보는 라벨이라면 사용자가 한창 고르는 중에 다시 내려와 버립니다.

`floatingLabel={false}`는 라벨을 노치에 고정하고, `startIcon`이 있으면 어느 쪽이든 노치에 남습니다 — 글리프가 내려온 라벨이 설 자리에 이미 서 있기 때문입니다.

:::

::: fw flutter

팝업이 열려 있는 것도 포커스로 칩니다. 그래서 목록이 열려 있는 동안에는 포커스가 어디에 있든 라벨이 올라가 있습니다.

`floatingLabel: false`는 라벨을 노치에 고정하고, `startIcon`이 있으면 어느 쪽이든 노치에 남습니다 — 글리프가 내려온 라벨이 설 자리에 이미 서 있기 때문입니다.

:::

### size

다섯 단계이고 텍스트 필드가 그려지는 것과 같은 단계입니다. 같은 `size`의 필드 옆에 놓인 셀렉트는 픽셀 단위로 맞춰집니다. 껍데기를 공유하는 이유가 그것입니다.

<Demo src="select/sizes" :minHeight="440">

::: fw react

<<< @/.vitepress/demos/select/sizes.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/sizes.dart

:::

</Demo>

`fullWidth`가 아닌 셀렉트는 말할 수 있는 가장 긴 문자열 — 모든 옵션, 플레이스홀더, 내려와 있는 라벨 — 의 너비를 유지합니다. 그래서 더 짧은 옵션을 골라도 방금 고른 포인터 아래에서 필드가 줄어들지 않습니다. 어느 옵션에도 없는 값처럼 그보다 긴 값은 말줄임표로 끝납니다.

## 팝업

`surface-container`에 elevation 2 — 이 라이브러리에서 정말로 떠 있는 유일한 면이고, 기본으로 그림자를 갖는 유일한 면입니다.

선택된 행은 채움만이 아니라 **체크**로 표시됩니다. 강조 표시는 키보드 커서의 모습이기도 하기 때문입니다. "선택됨"과 "화살표 키가 있는 곳"이 같은 색인 목록은 읽을 수 없는 목록입니다. 체크의 열은 모든 행에 예약되어 있어서, 선택이 아래로 내려가도 라벨이 옆으로 밀리지 않습니다. [체크박스나 라디오](#indicator)도 그 열에 들어갑니다.

팝업은 페이드로 나타납니다. 라이브러리의 다른 모든 팝업 — 메뉴, 팝오버, 콤보박스의 목록, 다이얼로그 — 과 같은 200ms, 같은 커브입니다. 불투명도만 바뀌고 그 외에는 아무것도 움직이지 않습니다. 미끄러지거나 확대되는 목록은 포인터가 이미 향하고 있던 행을 옮겨 버리기 때문입니다.

커서는 배경이 아니라 **상태 레이어**입니다. [MPMenu](./menu)가 강조된 행 아래에 까는 것과 같은 워시입니다. 배경으로 그리면 선택된 행의 채움을 대체할 수밖에 없고, 그러면 목록이 가장 자주 열리는 바로 그 행에서 커서가 보이지 않게 됩니다. 레이어는 그 위에 겹쳐지고, 나타나는 대신 서서히 짙어집니다.

## 접근성

::: fw react

- 트리거는 홈에 놓인 라벨로 이름이 붙고 `id`로 연결됩니다.
- 팝업의 위치 계산과 뒤집기, 포커스 트랩, typeahead, 폼과 함께 제출되는 숨은 input은 모두 Base UI가 담당합니다. `multiple`이면 폼은 고른 값마다 `name` 아래 항목을 하나씩 받고, `required`는 값이 하나 이상이기를 요구합니다.
- 목록은 고른 행에서 열리고, 그 행이 비활성이어도 마찬가지입니다. 화살표 키는 비활성 행을 건너뛰며 움직이고, 마지막 행에서 첫 행으로, 첫 행에서 마지막 행으로 돌아갑니다. Home과 End는 고를 수 있는 첫 행과 마지막 행으로 갑니다.
- `multiple`이면 목록에 `aria-multiselectable`이 붙고, 옵션마다 `aria-selected`로 골랐는지 알립니다. 트리거는 `combobox` 역할을 유지하고, 그 값은 이어 붙인 라벨입니다.
- 행에 그린 체크박스와 라디오는 보조기술에서 숨기고, 포커스도 누르기도 따로 받지 않습니다. 옵션은 행이고, 상태도 행이 갖습니다.
- 닫힌 트리거에서 글자를 치면 단일 셀렉트에서만 맞는 옵션을 고릅니다. 다중 셀렉트는 목록이 열린 뒤에 강조만 옮깁니다.
- `readOnly`는 값을 보여 주되 바꾸지 못하게 하고 탭 순서에 남습니다. 목록은 읽을 수 있게 열립니다. `disabled`는 둘 다 아닙니다.

:::

::: fw flutter

- 화면 낭독기에게 필드는 버튼 노드 하나입니다. 홈에 놓인 라벨로 이름이 붙고, 고른 옵션의 라벨을 값으로 갖고, 목록이 펼쳐졌는지 알립니다. 라벨, 값, 보조 텍스트를 한 번에 읽습니다.
- 목록이 열려 있는 동안에도 포커스는 트리거에 남습니다. 목록은 React 셀렉트처럼 고른 행에서 열리고, 그 행이 비활성이어도 마찬가지입니다. 화살표 키는 목록을 열고 비활성 행을 건너뛰며 움직이고, 마지막 행에서 첫 행으로, 첫 행에서 마지막 행으로 돌아갑니다. Home과 End는 고를 수 있는 첫 행과 마지막 행으로 갑니다. Enter나 Space는 강조된 행을 고르고, Escape, Tab, 바깥 누르기는 고르지 않고 닫습니다.
- 글자를 치면 그 글자로 시작하는 옵션으로 갑니다. 열린 목록에서는 강조가, 닫힌 셀렉트에서는 값 자체가 옮겨 갑니다. native select와 같습니다. 닫힌 `MPSelect.multiple`은 그렇게 고르지 않습니다. 집합에는 건너뛸 옵션 하나가 없기 때문입니다.
- `MPSelect.multiple`은 고른 라벨을 `, `로 이어 값으로 읽고, Enter나 Space는 강조된 행을 켜거나 끄면서 목록을 열어 둡니다. 행마다 골랐는지 알리고, 행에 그린 체크박스나 라디오는 시맨틱 트리에서 뺍니다.
- 방향 탐색, 즉 리모컨의 D-pad에서는 닫힌 셀렉트가 화살표를 포커스 시스템에 넘기고 Select나 Enter로 열립니다.
- `readOnly`는 값을 보여 주되 바꾸지 못하게 하고 포커스 순서에 남습니다. 목록은 읽을 수 있게 열리지만, 행을 누르거나 Enter를 눌러도 바뀌지 않고, 닫힌 트리거에서 글자를 쳐도 고르지 않습니다. `disabled`는 둘 다 아닙니다.
- `MPForm` 안에서는 `name`으로 값이 나머지와 함께 넘어가고, 아무것도 고르지 않은 필수 셀렉트는 제출을 막고 포커스를 받으며, 폼이 그 이름으로 돌려준 오류가 트리거 아래에 보입니다. `MPSelect.multiple`은 리스트를 넘기고, 필수라면 값이 하나 이상 있어야 합니다.

:::

::: fw flutter

## React 빌드와 다른 점

이 페이지의 대부분은 두 패키지에서 같습니다. 아래는 같지 않은 지점과 그 이유입니다.

| React | Flutter | 이유 |
| --- | --- | --- |
| `onValueChange` | `onChanged` | 평범한 변경에 붙는 Flutter의 이름입니다. |
| `defaultValue` | `initialValue` | Flutter의 이름입니다. `value`를 빼면 값이 아닌 표식이 기본값으로 들어가고, 그것이 셀렉트가 값을 직접 들게 만듭니다. `value: null`은 아무것도 고르지 않은 controlled 셀렉트입니다. |
| `string \| number` | `MPSelectValue` (`Object`) | Dart에는 유니언 타입이 없습니다. `String`이나 `num`을 넘기세요. |
| `multiple` | `MPSelect.multiple` | Dart의 매개변수는 다른 매개변수에 따라 타입을 바꿀 수 없어서, `MPCombobox`처럼 여러 값은 따로 있는 생성자입니다. |
| `multiple`에 `value={null}`, 빈 집합 | `MPSelect.multiple(value: null)`, 직접 들고 있음 | Dart에서는 뺀 매개변수와 `null`을 넘긴 매개변수가 똑같이 보입니다. 빈 집합은 `const []`입니다. |
| 형태와 맞지 않는 `indicator`는 타입 오류 | 디버그 빌드의 assert | 어느 생성자도 enum 매개변수를 좁힐 수 없습니다. 릴리스 빌드는 React가 런타임에 하듯 형태에 맞는 컨트롤을 그립니다. |
| `label`, `placeholder`, 옵션의 `label` (`ReactNode`) | `Widget?` | 보통 `Text`입니다. 화면 낭독기와 typeahead는 `Text`의 글자를 읽습니다. |
| 포커스가 목록 안으로 이동 | 포커스가 트리거에 남음 | 목록의 키가 트리거의 것이므로, 목록이 열려 있는 동안 외곽선이 포커스 색을 유지합니다. |
| `onKeyDown`, `onKeyUp` | `onKeyEvent` | `KeyEventResult`를 돌려주는 콜백 하나입니다. 셀렉트보다 먼저 모든 키를 듣습니다. |
| `onFocus`, `onBlur` | `onFocusChange` | `bool`을 받는 콜백 하나입니다. |
| `onClick`, `onDoubleClick`, `onContextMenu` | — | 포인터는 셀렉트를 `GestureDetector`로 감싸서 받습니다. |
| `id`, `className`, `style`, `classNames` | — | 넘겨줄 대상이 없습니다. |
| — | `semanticLabel`, `focusNode`, `autofocus` | 보이는 라벨이 없는 셀렉트의 이름과, 밖에서 다루는 포커스입니다. |

나머지는 일부러 맞췄습니다. 껍데기, 팝업의 면과 페이드, 행의 체크와 상태 레이어, 떠오르는 라벨, 크기 단계가 그렇습니다.

:::

## 함께 보기

- [MPTextField](./text-field) — 여기서 빌려 온 껍데기.
- [MPRadioGroup](./radio-group) — 한꺼번에 다 보여 줄 만한 개수의 옵션이라면.

::: fw react

- [Base UI Select](https://base-ui.com/react/components/select) — 아래에 깔린 동작.

:::
